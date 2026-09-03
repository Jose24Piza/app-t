import { Component, OnInit, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { Router } from '@angular/router';
import { Title } from '@angular/platform-browser';
import { ServicioBackendService } from '../servicio-backend.service';
import { formatearPrecio } from '../utils/precio.util';
import { cityLabel, imagenPortada } from '../utils/propiedad-labels.util';

// ✅ Importar Swiper
import Swiper from 'swiper';
import { register } from 'swiper/element/bundle';
register();

@Component({
  selector: 'app-inicio',
  templateUrl: './inicio.page.html',
  styleUrls: ['./inicio.page.scss'],
})
export class InicioPage implements OnInit, AfterViewInit {
  @ViewChild('swiper') swiperRef!: ElementRef;
  swiper!: Swiper;

  formatearPrecio = formatearPrecio;
  cityLabel = cityLabel;
  imagenPortada = imagenPortada;

  currentSlideIndex: number = 0;
  showProductos: boolean = false;
  showServicios: boolean = false;

  // Propiedades marcadas como "Destacar en el sitio público" (Property.isFeatured),
  // se muestran en su propia cuadrícula debajo de los botones de navegación,
  // antes del carrusel de ejemplo (que se deja tal cual, con sus datos de prueba).
  propiedadesDestacadas: any[] = [];

  // ✅ Datos de ejemplo del carrusel (sección aparte, sin tocar)
  slidesData = [
    {
      image: 'https://picsum.photos/1200/500?random=1',
      title: '¿Quieres traspasar tu casa?',
      description: 'Te ayudamos con todo el proceso',
      buttonText: 'Más información'
    },
    {
      image: 'https://picsum.photos/1200/500?random=2',
      title: 'Inversiones seguras',
      description: 'Rentabilidad garantizada',
      buttonText: 'Ver más'
    },
    {
      image: 'https://picsum.photos/1200/500?random=3',
      title: 'Propiedades exclusivas',
      description: 'Las mejores ubicaciones',
      buttonText: 'Descubrir'
    },
    {
      image: 'https://picsum.photos/1200/500?random=4',
      title: 'Asesoría personalizada',
      description: 'Te guiamos en cada paso',
      buttonText: 'Contactar'
    },
    {
      image: 'https://picsum.photos/1200/500?random=5',
      title: 'Financiamiento fácil',
      description: 'Las mejores tasas del mercado',
      buttonText: 'Simular'
    },
    {
      image: 'https://picsum.photos/1200/500?random=6',
      title: 'Documentación 100% legal',
      description: 'Seguridad y transparencia',
      buttonText: 'Saber más'
    }
  ];

  // ✅ Configuración del carrusel
  swiperConfig = {
    slidesPerView: 1,
    spaceBetween: 0,
    centeredSlides: true,
    loop: true,
    autoplay: {
      delay: 5000,
      disableOnInteraction: false,
    },
    pagination: {
      clickable: true,
    },
  };

  constructor(
    private router: Router,
    private titleService: Title,
    private servicioBackendService: ServicioBackendService,
  ) { }

  ngOnInit() {
    this.titleService.setTitle('Triomphe Bienes Raices');
    this.obtenerPropiedadesDestacadas();
  }

  ngAfterViewInit() {
    this.swiper = this.swiperRef?.nativeElement?.swiper;
  }

  obtenerPropiedadesDestacadas() {
    // Lectura pública (sin token): el backend ya filtra status="disponible"
    // para visitantes no logueados. isFeatured se filtra aquí porque el
    // backend no expone ese parámetro de consulta.
    this.servicioBackendService.obtenerPropiedades().subscribe(
      data => {
        this.propiedadesDestacadas = (data || []).filter(p => !!p.isFeatured);
      },
      error => {
        console.error('Error al obtener las propiedades destacadas:', error);
      }
    );
  }

  verPropiedad(clave: string) {
    this.router.navigate(['/propiedad', clave]);
  }

  // ✅ Métodos de navegación
  Agendar() {
    this.router.navigateByUrl("/agendar-cita");
  }

  Triompe() {
    this.router.navigateByUrl("/conocenos");
  }

  Catalogo() {
    this.router.navigateByUrl("/catalogo");
  }

  Contacto() {
    this.router.navigateByUrl("/contacto");
  }

  FAQ() {
    this.router.navigateByUrl("/dudas");
  }

  proceso() {
    this.router.navigateByUrl("/proceso");
  }

  servicios() {
    this.router.navigateByUrl("/servicios");
  }

  terminos() {
    this.router.navigateByUrl("/terminos");
  }

  // ✅ Métodos del carrusel
  slideChanged() {
    if (this.swiper) {
      this.currentSlideIndex = this.swiper.activeIndex;
    }
  }

  goToSlide(index: number) {
    if (this.swiper) {
      this.swiper.slideTo(index);
      this.currentSlideIndex = index;
    }
  }
}
