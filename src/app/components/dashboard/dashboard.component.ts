import { Component, OnInit } from '@angular/core';
import { ProgressService } from '../../services/progress.service';

interface Session {
  number: number;
  title: string;
  subtitle: string;
  duration: string;
  simulations: string;
  lineamientos: string;
  status: 'completed' | 'available' | 'locked';
  route: string;
  simId: number;
}

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {
  sessions: Session[] = [
    {
      number: 1,
      title: 'Introducción al concepto de Pensamiento Sistémico',
      subtitle: 'Justificación pedagógica, lluvia de ideas y síntesis inicial',
      duration: '45 min',
      simulations: 'Video + Lluvia de Ideas + Apropiación',
      lineamientos: 'Pensamiento Sistémico',
      status: 'available',
      route: '/laboratorio/introduccion',
      simId: 0
    },
    {
      number: 2,
      title: 'Identificar los componentes y establecer mecanismos de causa y efecto del sistema',
      subtitle: 'Interacciones bióticas y abióticas en el cultivo',
      duration: '90 min',
      simulations: 'Sim 1 (Factores del Cultivo)',
      lineamientos: 'Lineamientos 1 y 2: Causalidad y Componentes',
      status: 'available',
      route: '/laboratorio/factores-cultivo',
      simId: 1
    },
    {
      number: 3,
      title: 'Representación de escalas, proporciones y cantidades',
      subtitle: 'Escalas productivas, balance hídrico y nutrientes',
      duration: '90 min',
      simulations: 'Sim 2 (Escalas Productivas)',
      lineamientos: 'Lineamiento 3: Escalas y Proporciones',
      status: 'available',
      route: '/laboratorio/escalas-productivas',
      simId: 2
    },
    {
      number: 4,
      title: 'Estabilidad y cambio en el agrosistema',
      subtitle: 'Toma de decisiones ante crisis climáticas y plagas',
      duration: '120 min',
      simulations: 'Sim 3 (Resiliencia Agrícola) + Evaluación',
      lineamientos: 'Lineamientos 5, 6 y 7: Estabilidad y Totalidad',
      status: 'available',
      route: '/laboratorio/resiliencia-agricola',
      simId: 3
    }
  ];

  completedCount = 0;
  totalSessions = 4;

  constructor(
    private progressService: ProgressService
  ) {}

  ngOnInit(): void {
    // Todas las secuencias están desbloqueadas para todos los usuarios.
    this.sessions = this.sessions.map(session => ({ ...session, status: 'available' }));
    this.loadProgress();
  }

  loadProgress(): void {
    this.progressService.getProgress().subscribe({
      next: (progress) => {
        const completed = progress.completedSimulations || [];

        this.sessions = this.sessions.map(session => {
          if (completed.includes(session.number)) {
            return { ...session, status: 'completed' };
          }
          // Sin bloqueo secuencial: todas las secuencias quedan disponibles.
          return { ...session, status: 'available' };
        });

        this.completedCount = this.sessions.filter(s => s.status === 'completed').length;
      },
      error: (err) => {
        console.error('Error loading progress:', err);
        this.sessions = this.sessions.map(session => ({ ...session, status: 'available' }));
      }
    });
  }

  getStatusLabel(status: string): string {
    switch (status) {
      case 'completed': return '✅ Completada';
      case 'available': return '▶️ Disponible';
      case 'locked': return '🔒 Bloqueada';
      default: return '';
    }
  }

  get progressPercent(): number {
    return Math.round((this.completedCount / this.totalSessions) * 100);
  }
}
