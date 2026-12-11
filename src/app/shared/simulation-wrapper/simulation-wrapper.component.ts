import { Component, Input, OnInit } from '@angular/core';
import { EvidenciaService } from '../../services/evidencia.service';

@Component({
  selector: 'app-simulation-wrapper',
  templateUrl: './simulation-wrapper.component.html',
  styleUrls: ['./simulation-wrapper.component.css']
})
export class SimulationWrapperComponent implements OnInit {
  @Input() simTitle: string = '';
  @Input() sequenceTitle: string = '';
  @Input() simDescription: string = '';
  @Input() simNumber: number = 0; // 1: Factores Cultivo, 2: Escalas Productivas, 3: Resiliencia Agrícola
  @Input() lineamientos: string = '';
  @Input() bloque: 'agua' | 'agro' | 'intro' = 'agro';
  @Input() hasApropiacion: boolean = false;

  activeTab: 'apropiacion' | 'actividad' | 'simulador' | 'evaluacion' = 'simulador';
  evalLocked: boolean = false;

  evidenciaText: string = '';
  isEvidenciaSaved: boolean = false;
  isSaving: boolean = false;
  saveMessage: string = '';

  constructor(
    private evidenciaService: EvidenciaService
  ) {}

  ngOnInit() {
    this.checkPrerequisites();
    // Check if evidence already exists for this lab
    this.evidenciaService.getEvidencias().subscribe(evidencias => {
      const existing = evidencias.find(e => e.titulo === `Evidencia ${this.simTitle}`);
      if (existing) {
        this.evidenciaText = existing.contenido;
        this.isEvidenciaSaved = true;
      }
    });
  }

  checkPrerequisites() {
    // Todas las secuencias y evaluaciones están desbloqueadas para todos los usuarios.
    this.evalLocked = false;
  }

  setTab(tab: 'apropiacion' | 'actividad' | 'simulador' | 'evaluacion') {
    if (tab === 'evaluacion' && this.evalLocked) {
      alert('🔒 Esta evaluación está bloqueada. Debes completar las actividades y evaluaciones de las secuencias didácticas anteriores para desbloquearla.');
      return;
    }
    this.activeTab = tab;
  }

  saveEvidencia() {
    if (!this.evidenciaText.trim() || this.isSaving) return;
    this.isSaving = true;
    
    this.evidenciaService.saveTextEvidencia({
      titulo: `Evidencia ${this.simTitle}`,
      contenido: this.evidenciaText
    }).subscribe({
      next: () => {
        this.isEvidenciaSaved = true;
        this.isSaving = false;
        this.saveMessage = '✅ Evidencia guardada exitosamente';
        setTimeout(() => this.saveMessage = '', 3000);
      },
      error: () => {
        this.isSaving = false;
        this.saveMessage = '❌ Error al guardar la evidencia';
        setTimeout(() => this.saveMessage = '', 3000);
      }
    });
  }
}
