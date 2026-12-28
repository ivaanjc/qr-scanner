import {
  Component,
  OnDestroy,
  ChangeDetectorRef,
  inject
} from '@angular/core';

import { Html5Qrcode } from 'html5-qrcode';

@Component({
  selector: 'app-root',
  standalone: true,
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnDestroy {

  private cdr = inject(ChangeDetectorRef);

  scanner: Html5Qrcode | null = null;

  resultado = '';
  mensaje = '';
  escaneando = false;

  async iniciarCamara() {
    if (this.escaneando) return;

    this.mensaje = '';
    this.resultado = '';

    if (!window.isSecureContext || !navigator.mediaDevices) {
      this.mensaje = 'La cámara requiere HTTPS o localhost.';
      return;
    }

    try {
      this.scanner = new Html5Qrcode('reader');

      await this.scanner.start(
        { facingMode: 'environment' },
        {
          fps: 10,
          qrbox: { width: 200, height: 200 }
        },
        (texto) => {
          this.resultado = texto;
          this.cdr.detectChanges();
        },
        () => {}
      );

      this.escaneando = true;
      this.cdr.detectChanges();

    } catch (error) {
      console.error('Error al iniciar la cámara:', error);

      this.mensaje = 'No se ha podido iniciar la cámara.';
      this.escaneando = false;
      this.scanner = null;

      this.cdr.detectChanges();
    }
  }

  async detenerCamara() {
    try {
      if (this.scanner?.isScanning) {
        await this.scanner.stop();
      }

      this.escaneando = false;
      this.cdr.detectChanges();

    } catch (error) {
      console.error('Error al detener la cámara:', error);

      this.mensaje = 'Error al detener la cámara.';
      this.cdr.detectChanges();
    }
  }

  ngOnDestroy() {
    void this.detenerCamara();
  }
}