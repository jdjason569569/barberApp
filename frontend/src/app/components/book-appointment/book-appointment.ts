import { Component, OnInit, inject, signal, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { forkJoin, catchError, of } from 'rxjs';
import { UserService, UserDTO } from '../../services/user';
import { AppointmentService, AppointmentDTO, CreateAppointmentDTO } from '../../services/appointment';

@Component({
  selector: 'app-book-appointment',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './book-appointment.html',
  styleUrl: './book-appointment.css',
})
export class BookAppointment implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly userService = inject(UserService);
  private readonly appointmentService = inject(AppointmentService);

  // Signals para manejar el estado reactivo del componente
  clients = signal<UserDTO[]>([]);
  barbers = signal<UserDTO[]>([]);
  appointments = signal<AppointmentDTO[]>([]);
  
  isLoading = signal<boolean>(false);
  isSubmitting = signal<boolean>(false);
  errorMessage = signal<string | null>(null);
  successMessage = signal<string | null>(null);

  // Variables y Signals para arrastre y reprogramación
  private dragStart = 0;
  private currentDragId: string | null = null;
  private currentOffset = 0;

  activeSwipeId = signal<string | null>(null);
  activeSwipeDirection = signal<'left' | 'right' | null>(null);
  swappingSourceId = signal<string | null>(null);
  editingApptId = signal<string | null>(null);
  editDate = signal<string>('');
  editTime = signal<string>('');
  editBarberId = signal<string>('');
  
  // Lista de horas de cita disponibles para elegir
  timeSlots: string[] = [
    '08:00', '08:30', '09:00', '09:30', '10:00', '10:30',
    '11:00', '11:30', '12:00', '12:30', '13:00', '13:30',
    '14:00', '14:30', '15:00', '15:30', '16:00', '16:30',
    '17:00', '17:30', '18:00', '18:30', '19:00', '19:30'
  ];

  bookingForm!: FormGroup;

  // Formularios rápidos para agregar nuevos Clientes / Barberos inline
  showQuickUserForm = signal<boolean>(false);
  quickUserForm!: FormGroup;

  ngOnInit(): void {
    this.initForms();
    this.loadAllData();
  }

  private initForms(): void {
    const todayStr = new Date().toISOString().split('T')[0];

    // Formulario principal de reserva de cita
    this.bookingForm = this.fb.group({
      userId: ['', [Validators.required]],
      barberId: ['', [Validators.required]],
      date: [todayStr, [Validators.required]],
      time: ['', [Validators.required]]
    }, { validators: this.futureDateTimeValidator });

    // Formulario inline para crear clientes o barberos rápidos
    this.quickUserForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      role: ['CLIENT', [Validators.required]]
    });
  }

  // Custom validator para asegurar que la fecha y hora seleccionada es futura
  private futureDateTimeValidator(group: FormGroup): { [key: string]: boolean } | null {
    const dateVal = group.get('date')?.value;
    const timeVal = group.get('time')?.value;

    if (!dateVal || !timeVal) {
      return null;
    }

    try {
      const selectedDateTime = new Date(`${dateVal}T${timeVal}:00`);
      const now = new Date();
      if (selectedDateTime <= now) {
        return { pastDateTime: true };
      }
    } catch (e) {
      return { invalidDateTime: true };
    }

    return null;
  }

  loadAllData(): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);

    forkJoin({
      clients: this.userService.getClients().pipe(catchError(err => { console.error(err); return of([]); })),
      barbers: this.userService.getBarbers().pipe(catchError(err => { console.error(err); return of([]); })),
      appointments: this.appointmentService.getAppointments().pipe(catchError(err => { console.error(err); return of([]); }))
    }).subscribe({
      next: (res) => {
        this.clients.set(res.clients);
        this.barbers.set(res.barbers);
        
        // Ordenar citas por fecha descendente
        const sortedAppointments = res.appointments.sort((a, b) => 
          new Date(b.date).getTime() - new Date(a.date).getTime()
        );
        this.appointments.set(sortedAppointments);
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Error cargando los datos:', err);
        this.errorMessage.set('No se pudo conectar con el servidor API. Verifica que el backend esté corriendo en el puerto 3000.');
        this.isLoading.set(false);
      }
    });
  }

  onSubmit(): void {
    if (this.bookingForm.invalid) {
      this.bookingForm.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);
    this.errorMessage.set(null);
    this.successMessage.set(null);

    const { userId, barberId, date, time } = this.bookingForm.value;
    
    // Combinar fecha y hora para el formato ISO-8601 que requiere el backend
    const combinedDate = new Date(`${date}T${time}:00`);
    const dateIso = combinedDate.toISOString();

    const payload: CreateAppointmentDTO = {
      userId,
      barberId,
      date: dateIso
    };

    this.appointmentService.createAppointment(payload).subscribe({
      next: (res) => {
        this.successMessage.set('¡Cita agendada con éxito!');
        this.isSubmitting.set(false);
        this.bookingForm.get('time')?.reset('');
        this.loadAllData(); // Recargar citas para actualizar el listado
        
        // Limpiar mensaje de éxito en 5 segundos
        setTimeout(() => this.successMessage.set(null), 5000);
      },
      error: (err) => {
        console.error('Error al agendar cita:', err);
        this.isSubmitting.set(false);
        
        if (err.status === 409) {
          this.errorMessage.set('Conflicto: El barbero ya tiene una cita reservada dentro de este intervalo de 30 minutos.');
        } else if (err.error && err.error.message) {
          const msg = Array.isArray(err.error.message) ? err.error.message.join(', ') : err.error.message;
          this.errorMessage.set(`Error: ${msg}`);
        } else {
          this.errorMessage.set('Ocurrió un error inesperado al intentar agendar la cita.');
        }
      }
    });
  }

  // Utilidad para crear un nuevo usuario rápido
  onQuickUserSubmit(): void {
    if (this.quickUserForm.invalid) {
      this.quickUserForm.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);
    const userPayload = this.quickUserForm.value;

    this.userService.createUser(userPayload).subscribe({
      next: (res) => {
        this.isSubmitting.set(false);
        this.showQuickUserForm.set(false);
        this.quickUserForm.reset({ role: 'CLIENT' });
        this.loadAllData(); // Recargar datos
        
        this.successMessage.set(`Usuario "${res.name}" creado con éxito.`);
        setTimeout(() => this.successMessage.set(null), 4000);
      },
      error: (err) => {
        this.isSubmitting.set(false);
        console.error('Error creando usuario rápido:', err);
        this.errorMessage.set('No se pudo crear el usuario. Asegúrate de que el email no esté duplicado.');
      }
    });
  }

  // Utilidad mágica para sembrar datos de prueba automáticamente
  seedDemoData(): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);

    const demoBarbers: UserDTO[] = [
      { name: 'Juan Barber Master', email: 'juan.barber@barberia.com', role: 'BARBER' },
      { name: 'Carlos Estilista', email: 'carlos.r@barberia.com', role: 'BARBER' },
      { name: 'Mateo Navaja', email: 'mateo.navaja@barberia.com', role: 'BARBER' },
      { name: 'Alejandro Tijeras', email: 'alejandro.t@barberia.com', role: 'BARBER' },
      { name: 'Sebastián Golden Scissors', email: 'sebastian.g@barberia.com', role: 'BARBER' },
      { name: 'Ricardo Pomada VIP', email: 'ricardo.p@barberia.com', role: 'BARBER' },
      { name: 'Daniel Fade Master', email: 'daniel.f@barberia.com', role: 'BARBER' },
      { name: 'Santiago Perfilador', email: 'santiago.p@barberia.com', role: 'BARBER' }
    ];

    const demoClients: UserDTO[] = [
      { name: 'Diego Torres', email: 'diego.t@gmail.com', role: 'CLIENT' },
      { name: 'Lucas Silva', email: 'lucas.s@gmail.com', role: 'CLIENT' },
      { name: 'Sofia Castro', email: 'sofia.c@hotmail.com', role: 'CLIENT' },
      { name: 'Andrés Mendoza', email: 'andres.m@yahoo.com', role: 'CLIENT' },
      { name: 'Camila Restrepo', email: 'camila.r@outlook.com', role: 'CLIENT' },
      { name: 'Felipe Gómez', email: 'felipe.g@gmail.com', role: 'CLIENT' },
      { name: 'Valeria Ortiz', email: 'valeria.o@gmail.com', role: 'CLIENT' },
      { name: 'Gabriel Muñoz', email: 'gabriel.m@outlook.com', role: 'CLIENT' }
    ];

    const creations = [
      ...demoBarbers.map(b => this.userService.createUser(b).pipe(catchError(err => of(null)))),
      ...demoClients.map(c => this.userService.createUser(c).pipe(catchError(err => of(null))))
    ];

    forkJoin(creations).subscribe({
      next: (results) => {
        this.successMessage.set('¡Base de datos sembrada con los nuevos Barberos y Clientes de prueba!');
        this.loadAllData();
        setTimeout(() => this.successMessage.set(null), 5000);
      },
      error: (err) => {
        console.error('Error al sembrar base de datos:', err);
        this.loadAllData();
        this.errorMessage.set('Ocurrió un error inesperado al sembrar.');
        setTimeout(() => this.errorMessage.set(null), 5000);
      }
    });
  }

  // --- MÉTODOS DE ARRASTRE / SWIPE ---

  // Iniciar arrastre (mouse / touch)
  onDragStart(event: MouseEvent | TouchEvent, apptId: string): void {
    // Si estamos editando esa cita, no permitir deslizar para evitar conflicto de clicks/inputs
    if (this.editingApptId() === apptId) return;

    this.currentDragId = apptId;
    const clientX = 'touches' in event ? event.touches[0].clientX : event.clientX;
    this.dragStart = clientX;
    
    const cardEl = this.getCardElement(apptId);
    if (cardEl) {
      cardEl.style.transition = 'none';
    }
  }

  // Mover arrastre (Mouse / Touch)
  private onDragMove(event: MouseEvent | TouchEvent): void {
    if (!this.currentDragId) return;

    const clientX = 'touches' in event ? event.touches[0].clientX : event.clientX;
    const deltaX = clientX - this.dragStart;
    
    // Si ya estaba deslizado, el offset base depende de la dirección
    const baseOffset = this.activeSwipeId() === this.currentDragId 
      ? (this.activeSwipeDirection() === 'left' ? -120 : 120) 
      : 0;
    let newOffset = baseOffset + deltaX;

    // Límites para el deslizamiento (de -150px a 150px)
    if (newOffset > 150) newOffset = 150;
    if (newOffset < -150) newOffset = -150;

    this.currentOffset = newOffset;
    
    const cardEl = this.getCardElement(this.currentDragId);
    if (cardEl) {
      cardEl.style.transform = `translateX(${newOffset}px)`;
    }
  }

  // Finalizar arrastre
  private onDragEnd(): void {
    if (!this.currentDragId) return;

    const cardEl = this.getCardElement(this.currentDragId);
    if (cardEl) {
      cardEl.style.transition = 'transform 0.3s cubic-bezier(0.25, 0.8, 0.25, 1)';
      
      // Si el deslizamiento superó el umbral (-60px a la izquierda), mantener abierto a la izquierda
      if (this.currentOffset < -60) {
        cardEl.style.transform = 'translateX(-120px)';
        this.activeSwipeId.set(this.currentDragId);
        this.activeSwipeDirection.set('left');
      } 
      // Si el deslizamiento superó el umbral (60px a la derecha), mantener abierto a la derecha
      else if (this.currentOffset > 60) {
        cardEl.style.transform = 'translateX(120px)';
        this.activeSwipeId.set(this.currentDragId);
        this.activeSwipeDirection.set('right');
      } 
      // Si no, retornar al centro
      else {
        cardEl.style.transform = 'translateX(0px)';
        if (this.activeSwipeId() === this.currentDragId) {
          this.activeSwipeId.set(null);
          this.activeSwipeDirection.set(null);
        }
      }
    }

    this.currentDragId = null;
    this.currentOffset = 0;
  }

  // Escuchadores de eventos globales para suavidad
  @HostListener('window:mousemove', ['$event'])
  onWindowMouseMove(event: MouseEvent): void {
    this.onDragMove(event);
  }

  @HostListener('window:touchmove', ['$event'])
  onWindowTouchMove(event: TouchEvent): void {
    // Para evitar scroll vertical en móviles mientras se arrastra horizontalmente
    if (this.currentDragId) {
      if (event.cancelable) {
        event.preventDefault();
      }
      this.onDragMove(event);
    }
  }

  @HostListener('window:mouseup')
  onWindowMouseUp(): void {
    this.onDragEnd();
  }

  @HostListener('window:touchend')
  onWindowTouchEnd(): void {
    this.onDragEnd();
  }

  private getCardElement(apptId: string): HTMLElement | null {
    return document.getElementById(`appt-card-${apptId}`);
  }

  // --- MÉTODOS DE EDICIÓN / REPROGRAMACIÓN ---

  // Abrir formulario de reprogramación
  startReschedule(appt: AppointmentDTO): void {
    // Cerrar el deslizamiento de la tarjeta primero
    const cardEl = this.getCardElement(appt.id);
    if (cardEl) {
      cardEl.style.transition = 'transform 0.3s ease';
      cardEl.style.transform = 'translateX(0px)';
    }
    this.activeSwipeId.set(null);

    // Cargar valores de la cita en los signals de edición
    const dateObj = new Date(appt.date);
    const dateStr = dateObj.getFullYear() + '-' + 
      String(dateObj.getMonth() + 1).padStart(2, '0') + '-' + 
      String(dateObj.getDate()).padStart(2, '0');
    
    const hours = String(dateObj.getHours()).padStart(2, '0');
    const minutes = String(dateObj.getMinutes()).padStart(2, '0');
    const timeStr = `${hours}:${minutes}`;

    this.editDate.set(dateStr);
    this.editTime.set(timeStr);
    this.editBarberId.set(appt.barberId);
    this.editingApptId.set(appt.id);
  }

  // Cancelar reprogramación
  cancelReschedule(): void {
    this.editingApptId.set(null);
  }

  // Guardar reprogramación (turno modificado)
  saveReschedule(apptId: string): void {
    const newDateStr = this.editDate();
    const newTimeStr = this.editTime();
    const newBarberId = this.editBarberId();

    if (!newDateStr || !newTimeStr || !newBarberId) {
      this.errorMessage.set('Por favor completa todos los campos para reprogramar.');
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set(null);
    this.successMessage.set(null);

    // Combinar la nueva fecha y hora
    const combinedDate = new Date(`${newDateStr}T${newTimeStr}:00`);
    
    // Validar fecha futura
    const now = new Date();
    if (combinedDate <= now) {
      this.errorMessage.set('La nueva fecha y hora de la cita deben ser en el futuro.');
      this.isLoading.set(false);
      return;
    }

    this.appointmentService.updateAppointment(apptId, {
      date: combinedDate.toISOString(),
      barberId: newBarberId
    }).subscribe({
      next: (res) => {
        this.successMessage.set('¡Cita reprogramada con éxito!');
        this.editingApptId.set(null);
        this.loadAllData();
        
        setTimeout(() => this.successMessage.set(null), 5000);
      },
      error: (err) => {
        console.error('Error al reprogramar cita:', err);
        this.isLoading.set(false);
        
        if (err.status === 409) {
          this.errorMessage.set('Conflicto: El barbero ya tiene una cita reservada dentro de este intervalo de 30 minutos.');
        } else if (err.error && err.error.message) {
          const msg = Array.isArray(err.error.message) ? err.error.message.join(', ') : err.error.message;
          this.errorMessage.set(`Error: ${msg}`);
        } else {
          this.errorMessage.set('Ocurrió un error al intentar reprogramar la cita.');
        }
      }
    });
  }

  // --- MÉTODOS DE INTERCAMBIO / SWAP ---

  // Iniciar intercambio de horarios
  startSwap(apptId: string): void {
    // Cerrar el deslizamiento de la tarjeta primero
    const cardEl = this.getCardElement(apptId);
    if (cardEl) {
      cardEl.style.transition = 'transform 0.3s ease';
      cardEl.style.transform = 'translateX(0px)';
    }
    this.activeSwipeId.set(null);
    this.activeSwipeDirection.set(null);

    // Si ya era el origen, cancelar
    if (this.swappingSourceId() === apptId) {
      this.swappingSourceId.set(null);
      return;
    }

    this.swappingSourceId.set(apptId);
    this.successMessage.set('Modo Intercambio: Haz clic en otra cita de la lista para intercambiar sus horarios.');
  }

  // Cancelar intercambio
  cancelSwap(): void {
    this.swappingSourceId.set(null);
    this.successMessage.set(null);
  }

  // Ejecutar intercambio al hacer clic en otra cita
  selectSwapTarget(targetApptId: string): void {
    const sourceId = this.swappingSourceId();
    if (!sourceId) return;
    
    // Si hace clic en la misma, cancelar o ignorar
    if (sourceId === targetApptId) {
      this.swappingSourceId.set(null);
      this.successMessage.set(null);
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set(null);
    this.successMessage.set(null);

    this.appointmentService.swapAppointments(sourceId, targetApptId).subscribe({
      next: (res) => {
        this.successMessage.set('¡Horarios intercambiados con éxito!');
        this.swappingSourceId.set(null);
        this.loadAllData();
        
        setTimeout(() => this.successMessage.set(null), 5000);
      },
      error: (err) => {
        console.error('Error al intercambiar horarios:', err);
        this.isLoading.set(false);
        this.swappingSourceId.set(null);
        
        if (err.status === 409 || err.status === 400) {
          const msg = err.error?.message || 'Conflicto de horario al realizar el intercambio.';
          this.errorMessage.set(`No se pudo intercambiar: ${msg}`);
        } else {
          this.errorMessage.set('Ocurrió un error inesperado al intentar intercambiar los horarios.');
        }
      }
    });
  }
}
