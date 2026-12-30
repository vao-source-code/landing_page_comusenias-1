import { Component } from '@angular/core';

interface VowelGuideItem {
  letter: string;
  image: string;
  description: string;
}

interface FaqItem {
  question: string;
  answer: string;
}

@Component({
  selector: 'app-abecedario-lsa',
  templateUrl: './abecedario-lsa.component.html',
  styleUrls: ['./abecedario-lsa.component.css']
})
export class AbecedarioLsaComponent {
  public readonly playStoreUrl =
    'https://play.google.com/store/apps/details?id=com.ars.comusenias&hl=es_AR';

  public readonly vowelsGuide: VowelGuideItem[] = [
    {
      letter: 'A',
      image: 'assets/vocales/letra_a_preview.png',
      description: 'Puño cerrado relajado con el pulgar apoyado al costado, apuntando hacia arriba.'
    },
    {
      letter: 'E',
      image: 'assets/vocales/letra_e_preview.png',
      description: 'Pulgar e índice formando una "C" abierta, con los otros tres dedos cerrados.'
    },
    {
      letter: 'I',
      image: 'assets/vocales/letra_i_preview.png',
      description: 'Mano cerrada dejando únicamente el dedo índice extendido hacia arriba.'
    },
    {
      letter: 'O',
      image: 'assets/vocales/letra_o_preview.png',
      description: 'Punta del pulgar y del índice juntas en círculo, con los otros tres dedos arriba.'
    },
    {
      letter: 'U',
      image: 'assets/vocales/letra_u_preview.png',
      description: 'Dedo índice y meñique extendidos hacia arriba, con los dedos del medio cerrados.'
    }
  ];

  public readonly faqs: FaqItem[] = [
    {
      question: '¿Para qué sirve el abecedario dactilológico en LSA?',
      answer:
        'En la Lengua de Señas Argentina (LSA) el alfabeto manual se utiliza principalmente para deletrear nombres propios, apellidos, direcciones, marcas o términos técnicos que no tienen una seña específica asignada.'
    },
    {
      question: '¿El abecedario en lengua de señas es igual en todo el mundo?',
      answer:
        'No. Cada país tiene su propia lengua de señas con gramática y alfabeto manual propios. La LSA (reconocida oficialmente en Argentina por la Ley Nacional 27.710) tiene configuraciones distintas a la ASL de Estados Unidos o la LSE de España.'
    },
    {
      question: '¿Con qué mano se hace el abecedario en LSA?',
      answer:
        'Se realiza con tu mano dominante (derecha si sos diestro, izquierda si sos zurdo). Lo importante es mantener siempre la misma mano activa al deletrear para que el movimiento sea claro y natural.'
    },
    {
      question: '¿Dónde puedo practicar el abecedario completo de LSA gratis?',
      answer:
        'Podés empezar practicando las vocales ahora mismo en la demo interactiva de esta página y descargar Comuseñas gratis en Google Play (Android) para practicar el abecedario completo, números, saludos y vocabulario cotidiano con corrección por cámara e IA.'
    }
  ];
}
