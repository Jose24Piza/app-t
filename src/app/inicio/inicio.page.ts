import { Component, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { Router } from '@angular/router'; 
import { Title } from '@angular/platform-browser';

// ✅ Importar Swiper
import Swiper from 'swiper';
import { register } from 'swiper/element/bundle';
register();

@Component({
  selector: 'app-inicio',
  templateUrl: './inicio.page.html',
  styleUrls: ['./inicio.page.scss'],
})
export class InicioPage implements AfterViewInit {
  @ViewChild('swiper') swiperRef!: ElementRef;
  swiper!: Swiper;

  currentSlideIndex: number = 0;
  showProductos: boolean = false;
  showServicios: boolean = false;

  // ✅ Datos del carrusel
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

  constructor(private router: Router, private titleService: Title) { }

  ngOnInit() {
    this.titleService.setTitle('Triomphe Bienes Raices');
  }

  ngAfterViewInit() {
    this.swiper = this.swiperRef.nativeElement.swiper;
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