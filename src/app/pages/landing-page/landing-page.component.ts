import { Component, OnInit, AfterViewInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { SupportModalService } from 'src/app/services/support-modal.service';
import { FirebaseService } from 'src/app/services/firebase.service';
import { SignDemoComponent } from 'src/app/shared/sign-demo/sign-demo.component';

export interface Founder {
  name: string;
  role: string;
  bio: string;
  image: string;
  linkedin?: string;
}

export interface PressItem {
  name: string;
  url: string;
  title: string;
  logo?: string;
  textLogo?: string;
  compact?: boolean;
}

@Component({
  selector: 'app-landing-page',
  templateUrl: './landing-page.component.html',
  styleUrls: ['./landing-page.component.css']
})
export class LandingPageComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('presentationVideo') presentationVideoRef?: ElementRef<HTMLVideoElement>;
  @ViewChild(SignDemoComponent) signDemoComponent?: SignDemoComponent;

  private observer?: IntersectionObserver;
  private videoObserver?: IntersectionObserver;
  private videoPreloadObserver?: IntersectionObserver;

  public isVideoPlaying = false;
  public isVideoMuted = true;
  public shouldLoadVideo = false;

  // iOS Waitlist state (lazy-loads Firebase only on submit)
  public iosStatus: 'idle' | 'submitting' | 'success' | 'error' = 'idle';
  public iosFeedback = '';

  public readonly founders: Founder[] = [
    {
      name: 'Víctor Orué',
      role: 'Fundador & Ingeniero de Software',
      bio: 'Fundador de Comuseñas: impulsa el desarrollo técnico de la app y la IA de reconocimiento de señas para hacer más accesible el aprendizaje de la LSA.',
      image: 'assets/figma/fundadores/victor_cutout.webp',
      linkedin: 'https://www.linkedin.com/in/victor-andrian-orue/'
    },
    {
      name: 'Juan Guerrero Aguilar',
      role: 'Fundador & Impulsor del Proyecto',
      bio: 'Inspirador de Comuseñas a partir de su vivencia con hipoacusia profunda bilateral, transformando barreras de comunicación en tecnología inclusiva.',
      image: 'assets/figma/fundadores/juan_cutout.webp',
      linkedin: 'https://www.linkedin.com/in/juan-matias-guerrero-aguilar-a8b389184/'
    }
  ];

  public readonly pressItems: PressItem[] = [
    {
      name: 'Otro Día Perdido - El Trece',
      url: 'https://www.eltrecetv.com.ar/otro-dia-perdido/2026/09/18/la-historia-detras-de-comusenas-la-inovadora-app-desarrolada-en-argentina-que-destaco-mario-pergolini/',
      title: 'Nota en El Trece (Otro Día Perdido con Mario Pergolini) sobre Comuseñas',
      logo: 'assets/noticias/otro_dia_perdido.webp',
      compact: true
    },
    {
      name: 'Clarín',
      url: 'https://www.clarin.com/zonales/crearon-app-aprender-lenguaje-senas_0_JJ6ghmrKJX.html',
      title: 'Nota en Clarín sobre Comuseñas',
      logo: 'assets/noticias/clarin.webp'
    },
    {
      name: 'Página|12',
      url: 'https://www.pagina12.com.ar/704301-comusenas-para-la-hipoacusia-profunda-bilateral/',
      title: 'Nota en Página|12 sobre Comuseñas',
      textLogo: 'Página|12'
    },
    {
      name: 'Primer Plano Online',
      url: 'https://primerplanoonline.com.ar/un-graduado-de-la-unlam-con-hipoacusia-creo-una-innovadora-aplicacion-para-ensenar-lengua-de-senas/',
      title: 'Nota en Primer Plano Online sobre Comuseñas',
      logo: 'assets/noticias/noticia_primer_plano.webp'
    },
    {
      name: 'Viví el Oeste',
      url: 'https://www.vivieloeste.com.ar/noticias/2024/01/09/65328-unlam-graduado-premiado-por-app-que-ensena-lengua-de-senas',
      title: 'Nota en Viví el Oeste sobre Comuseñas',
      logo: 'assets/noticias/vivi_el_oeste.webp'
    },
    {
      name: 'Desde el Conocimiento',
      url: 'https://desdeelconocimiento.com.ar/tag/comusenas/',
      title: 'Nota en Desde el Conocimiento sobre Comuseñas',
      logo: 'assets/noticias/desde_el_conocimiento.webp'
    },
    {
      name: 'Noticias UNL',
      url: 'https://www.unl.edu.ar/noticias/news/view/la_jije_2024_destac%C3%B3_a_emprendedores_innovadores',
      title: 'Nota en Noticias UNL sobre Comuseñas',
      logo: 'assets/noticias/Unl_argentina_logo.webp'
    },
    {
      name: 'Portal CyT UNLaM',
      url: 'https://cyt.unlam.edu.ar/index.php?seccion=-1&accion=noticia&idNoticia=87',
      title: 'Nota en Portal CyT UNLaM sobre Comuseñas',
      logo: 'assets/noticias/cyt_unlam.webp'
    }
  ];

  constructor(
    private route: ActivatedRoute,
    private supportModalService: SupportModalService,
    private firebaseService: FirebaseService
  ) {}

  public openSupportModal(): void {
    this.supportModalService.open();
  }

  public async submitIosWaitlist(event: Event, emailInput: HTMLInputElement): Promise<void> {
    event.preventDefault();
    const email = (emailInput.value || '').trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      this.iosStatus = 'error';
      this.iosFeedback = 'Ingresá un correo electrónico válido.';
      return;
    }

    this.iosStatus = 'submitting';
    this.iosFeedback = '';

    try {
      await this.firebaseService.saveIosWaitlistEmail(email);
      this.iosStatus = 'success';
      this.iosFeedback = '¡Listo! Te vamos a avisar apenas salga Comuseñas para iPhone y iPad.';
      emailInput.value = '';
    } catch {
      this.iosStatus = 'error';
      this.iosFeedback = 'No pudimos guardar tu correo en este momento. Probá nuevamente en unos segundos.';
    }
  }

  public scrollToInteractiveDemo(): void {
    if (typeof document === 'undefined') {
      return;
    }
    const section = document.getElementById('probar-demo');
    if (section) {
      section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  ngOnInit(): void {}

  ngAfterViewInit(): void {
    this.setupScrollAnimations();
    this.setupVideoAutoplayOnScroll();

    if (this.route.snapshot.data['scrollToIos'] || this.route.snapshot.fragment === 'ios') {
      this.scrollToIosWaitlist();
    }
  }

  public scrollToIosWaitlist(): void {
    if (typeof document === 'undefined') {
      return;
    }
    setTimeout(() => {
      const box = document.getElementById('ios');
      if (box) {
        box.closest('.reveal-scale')?.classList.add('is-visible');
        box.scrollIntoView({ behavior: 'smooth', block: 'center' });
        const input = document.getElementById('iosWaitlistEmail') as HTMLInputElement | null;
        if (input) {
          setTimeout(() => input.focus({ preventScroll: true }), 450);
        }
      }
    }, 150);
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
    this.videoObserver?.disconnect();
    this.videoPreloadObserver?.disconnect();
  }

  public playVideo(videoElement: HTMLVideoElement): void {
    this.isVideoPlaying = true;
    videoElement.play().catch(() => {
      this.isVideoPlaying = false;
    });
  }

  public togglePlayVideo(videoElement: HTMLVideoElement): void {
    if (!this.shouldLoadVideo) {
      this.shouldLoadVideo = true;
      setTimeout(() => {
        videoElement.load();
        this.playVideo(videoElement);
      }, 0);
      return;
    }

    if (videoElement.paused) {
      this.playVideo(videoElement);
    } else {
      videoElement.pause();
      this.isVideoPlaying = false;
    }
  }

  public toggleMuteVideo(videoElement: HTMLVideoElement): void {
    videoElement.muted = !videoElement.muted;
    this.isVideoMuted = videoElement.muted;
    if (videoElement.paused) {
      this.playVideo(videoElement);
    }
  }

  public onVideoPause(): void {
    this.isVideoPlaying = false;
  }

  private setupVideoAutoplayOnScroll(): void {
    const videoEl = this.presentationVideoRef?.nativeElement;
    if (!videoEl || typeof window === 'undefined' || !('IntersectionObserver' in window)) {
      this.shouldLoadVideo = true;
      return;
    }

    videoEl.muted = true;
    this.isVideoMuted = true;

    this.videoPreloadObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach(entry => {
          if (entry.isIntersecting && !this.shouldLoadVideo) {
            this.shouldLoadVideo = true;
            setTimeout(() => videoEl.load(), 0);
            obs.disconnect();
          }
        });
      },
      { rootMargin: '280px 0px' }
    );
    this.videoPreloadObserver.observe(videoEl);

    this.videoObserver = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            if (!this.shouldLoadVideo) {
              this.shouldLoadVideo = true;
              setTimeout(() => {
                videoEl.load();
                this.playVideo(videoEl);
              }, 0);
            } else {
              videoEl.play().then(() => {
                this.isVideoPlaying = true;
              }).catch(() => {
                this.isVideoPlaying = false;
              });
            }
          } else {
            if (!videoEl.paused) {
              videoEl.pause();
            }
            this.isVideoPlaying = false;
          }
        });
      },
      { threshold: 0.3 }
    );

    this.videoObserver.observe(videoEl);
  }

  private setupScrollAnimations(): void {
    const selector = '.reveal-on-scroll, .reveal-left, .reveal-right, .reveal-scale';
    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) {
      document.querySelectorAll(selector).forEach(el => el.classList.add('is-visible'));
      return;
    }

    this.observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.1,
        rootMargin: '0px 0px -30px 0px'
      }
    );

    document.querySelectorAll(selector).forEach(el => this.observer?.observe(el));
  }
}
