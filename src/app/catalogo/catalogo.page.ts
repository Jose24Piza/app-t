import { Component, OnInit  } from '@angular/core';
import { Router } from '@angular/router';
import { ServicioBackendService } from '../servicio-backend.service';
import { EstadoServ } from '../EstadoServ';
import { CiuServ } from '../CiuServ';

@Component({
  selector: 'app-catalogo',
  templateUrl: './catalogo.page.html',
  styleUrls: ['./catalogo.page.scss'],
})
export class CatalogoPage implements OnInit {

  showSelects: boolean = false;
  showSelects2:boolean = false;

  propiedades: any[] = [];  // Guarda los datos las propiedades
  estados: any[] = []; // Guarda los estados
  ciudades: any[] = []; // Guarda las ciudades 
  colonias: any[] = []; // Guarda las colonias

  estadoSeleccionado: string = "";//segun la opcion seleccionada del ion-select
  ciudadSeleccionada: string = "";
  coloniaSeleccionada: string = "";

  //datos a buscar
  claveB: string ="";
  statusB: string="";

  // ===== Modal "Contactar" (mismo formato que el formulario de Contacto) =====
  isModalOpen: boolean = false;
  propiedadSeleccionada: any = null;

  formData: any = {
    clave: '',   // se autocompleta con propiedad.clave al abrir el formulario
    name: '',
    phone: '',
    email: '',
    message: ''
  };


  constructor(//importaciones de las funciones y back end
    private router: Router,
    private ServicioBackendService: ServicioBackendService,
    private EstadoServ: EstadoServ,
    private CiuServ: CiuServ,
  
  ) {

  }

  ngOnInit() {
    this.obtenerPropiedades();//inicializa para que muestre todas las propiedades que se tien
    this.obtenerEstados();//inicializa para que se muestre todos los estados que se tiene
  }
  toggleSelectOptions() {
    this.showSelects = !this.showSelects;
  }
  toggleSelectOptions2() {
    this.showSelects2 = !this.showSelects2;
  }


  Propiedad(clave: string) {//pasa la clave para abrir una pestaña con mas informacion de la propiedad con dicha clave
    this.router.navigate(['/propiedad', clave]);
  }

  // Abre el modal de contacto para una propiedad específica y autocompleta
  // el campo "clave" con propiedad.clave
  abrirFormularioContacto(propiedad: any) {
    this.propiedadSeleccionada = propiedad;
    this.formData.clave = propiedad?.clave || '';
    this.isModalOpen = true;
  }

  cerrarFormulario() {
    this.isModalOpen = false;
    this.propiedadSeleccionada = null;
    this.clearForm();
  }

  clearForm() {
    this.formData = {
      clave: '',
      name: '',
      phone: '',
      email: '',
      message: ''
    };
  }

  validateForm(): boolean {
    if (!this.formData.name || this.formData.name.trim() === '') {
      console.log('Nombre requerido');
      return false;
    }
    if (!this.formData.phone || this.formData.phone.trim() === '') {
      console.log('Teléfono requerido');
      return false;
    }
    return true;
  }

  buildWhatsAppMessage(): string {
    let message = `*Nuevo contacto de Triomphe - Catálogo*\n\n`;
    message += `*Clave de la propiedad:* ${this.formData.clave}\n`;

    if (this.propiedadSeleccionada) {
      message += `*Ubicación:* ${this.propiedadSeleccionada.colonia}, ${this.propiedadSeleccionada.ciudad}\n`;
    }

    message += `*Nombre:* ${this.formData.name}\n`;
    message += `*Teléfono:* ${this.formData.phone}\n`;

    if (this.formData.email) {
      message += `*Correo:* ${this.formData.email}\n`;
    }

    if (this.formData.message) {
      message += `\n*Mensaje:*\n${this.formData.message}\n`;
    }

    message += `\n---\nEnviado desde el catálogo de la página web de Triomphe`;

    return message;
  }

  sendWhatsAppMessage() {
    if (!this.validateForm()) {
      console.log('Por favor complete todos los campos requeridos');
      return;
    }

    const message = this.buildWhatsAppMessage();
    const encodedMessage = encodeURIComponent(message);
    const phoneNumber = '521234567890'; // Reemplazar con número real

    window.open(`https://wa.me/${phoneNumber}?text=${encodedMessage}`, '_blank');

    this.cerrarFormulario();
  }





  obtenerPropiedades() {//obtiene las propiedades almacenadas en la BD
    this.ServicioBackendService.obtenerPropiedades().subscribe(
      data => {
        this.propiedades = data;
        console.log(this.propiedades);
      },
      error => {
        console.error('Error al obtener las propiedades:', error);
      }
    );
  }

  obtenerEstados() {//obbtiene los estados de la BD
    this.EstadoServ.obtenerEstados().subscribe(
      data => {
        this.estados = data;
        console.log(this.estados);
      },
      error => {
        console.error('Error al obtener los estados:', error);
      }
    );
  }



  filtroEst_Ciu() {
    this.obtenerPropiedadesxEstado();//obtiene las propiedades que pertenezcan al estado
    this.CiuServ.obtenerCiudades().subscribe(//obtiene las ciudades que pertenecen al estado seleccionado
      data => {
        this.ciudades = data.filter(ciudad => ciudad.estado === this.estadoSeleccionado);
        console.log(this.ciudades);
      },
      error => {
        console.error('Error al obtener las ciudades:', error);
      }
    );
  }

  obtenerPropiedadesxCiu() {//obtiene las propiedades que pertenezcan a la ciudad
    this.ServicioBackendService.obtenerPropiedades().subscribe(
      data => {
        this.propiedades = data.filter(
          propiedad => propiedad.ciudad === this.ciudadSeleccionada && propiedad.estado === this.estadoSeleccionado
        );
           console.log(this.propiedades);
        this.obtenerColonias(); // Actualiza las colonias cuando se selecciona una ciudad
      },
      error => {
        console.error('Error al obtener las propiedades:', error);
      }
    );
  }

  obtenerPropiedadesxEstado() {//obtiene las propiedades que pertenezcan al estado
    this.ServicioBackendService.obtenerPropiedades().subscribe(
      data => {
        this.propiedades = data.filter(propiedad => propiedad.estado === this.estadoSeleccionado);
        console.log(this.propiedades);
      },
      error => {
        console.error('Error al obtener las propiedades:', error);
      }
    );
  }

  obtenerColonias() {
    const coloniasSet: Set<string> = new Set();//campo para verificar si una colonia se repite

    this.propiedades.forEach((propiedad) => {//entra para ver los datos del array propiedades
      if (propiedad.ciudad === this.ciudadSeleccionada && propiedad.estado === this.estadoSeleccionado) {//verifica las propiedades de la ciudad seleccionada
        coloniasSet.add(propiedad.colonia);//alamacena las colonias de dichas propiedades
      }
    });

    this.colonias = Array.from(coloniasSet);//elimina repeticiones
    console.log(this.colonias); // Imprime las colonias únicas en la consola
  }
  obtenerPropiedadesxColonia() {
    this.ServicioBackendService.obtenerPropiedades().subscribe(
      data => {
        this.propiedades = data.filter(
          propiedad => propiedad.ciudad === this.ciudadSeleccionada && propiedad.estado === this.estadoSeleccionado && propiedad.colonia === this.coloniaSeleccionada
        );
      },
      error => {
        console.error('Error al obtener las propiedades:', error);
      }
    );
  }
  
/*

  buscarPorClave() {

  
    // Filtrar las propiedades basadas en la claveB después de haber filtrado por estado, ciudad y colonia.
    this.propiedades = this.propiedades.filter(propiedad =>
      propiedad.clave.includes(this.claveB)
    );
  
    console.log(this.propiedades);
  }
  
  
  Buscar(){
    this.obtenerPropiedades();//inicializa para que muestre todas las propiedades que se tien

    this.buscarPorClave();
  }
*/
generarWhatsAppUrl(clave: string): string {
  const baseUrl = 'https://wa.me/+526565792750';
  const mensaje = `Me interesa la propiedad con Clave: ${clave}`;
  const mensajeCodificado = encodeURIComponent(mensaje);
  return `${baseUrl}?text=${mensajeCodificado}`;
}
contactar(propiedad: any) {
  const whatsappUrl = this.generarWhatsAppUrl(propiedad.clave);
  window.open(whatsappUrl, '_blank');
}
  
}
