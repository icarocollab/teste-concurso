import { Question } from "./types";

export const INITIAL_QUESTIONS: Question[] = [
  {
    id: "1",
    subject: "Direito Constitucional",
    text: "De acordo com a Constituição Federal de 1988, são objetivos fundamentais da República Federativa do Brasil, EXCETO:",
    options: [
      "Construir uma sociedade livre, justa e solidária.",
      "Garantir o desenvolvimento nacional.",
      "Erradicar a pobreza e a marginalização e reduzir as desigualdades sociais e regionais.",
      "Promover o bem de todos, sem preconceitos de origem, raça, sexo, cor, idade e quaisquer outras formas de discriminação.",
      "Prevalência dos direitos humanos."
    ],
    correctAnswer: 4,
    explanation: "A prevalência dos direitos humanos é um princípio que rege o Brasil em suas relações internacionais (Art. 4º), e não um objetivo fundamental (Art. 3º)."
  },
  {
    id: "2",
    subject: "Direito Constitucional",
    text: "A respeito dos direitos e deveres individuais e coletivos, assinale a alternativa correta:",
    options: [
      "É livre a manifestação do pensamento, sendo permitido o anonimato em casos de segurança nacional.",
      "É plena a liberdade de associação para fins lícitos, inclusive a de caráter paramilitar.",
      "A casa é asilo inviolável do indivíduo, ninguém nela podendo penetrar sem consentimento do morador, salvo em caso de flagrante delito ou desastre, ou para prestar socorro, ou, durante o dia, por determinação judicial.",
      "A lei penal retroagirá sempre para beneficiar ou prejudicar o réu, conforme o caso.",
      "Ninguém será privado de direitos por motivo de crença religiosa ou de convicção filosófica ou política, em qualquer hipótese."
    ],
    correctAnswer: 2,
    explanation: "O Art. 5º, XI da CF/88 estabelece a inviolabilidade do domicílio com as exceções citadas."
  },
  {
    id: "3",
    subject: "Direito Administrativo",
    text: "Sobre os poderes da Administração Pública, o poder que permite à Administração distribuir e escalonar as funções de seus órgãos é o:",
    options: [
      "Poder Regulamentar",
      "Poder Hierárquico",
      "Poder Disciplinar",
      "Poder de Polícia",
      "Poder Discricionário"
    ],
    correctAnswer: 1,
    explanation: "O Poder Hierárquico é o que permite à Administração organizar sua estrutura interna, estabelecendo relações de subordinação e coordenação."
  }
];
