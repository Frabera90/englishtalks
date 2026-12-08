import type { FamiliareContent } from "@/lib/social/types";

// "Ti suona familiare?" posts (decided 8 Dec 2026): a selfie and a first-person line the viewer may
// recognise in themselves. Never a testimonial: no names, nothing that says the person is a member.
// Real testimonials come after the first sessions, with written consent. If the people in the
// photos are real, their consent to appear in ads is needed before publishing.
// 8 Dec 2026: already saved into these ig2 slots (Instagram, 18:30), replacing the carousels that were there
// (their texts are in docs/backup/social-2026-12-07-hand-written.json: reusable in January). The Studio button only fills empty slots.

const CTA = "English Talks è un club online: ogni settimana un tema nuovo, in un piccolo gruppo del tuo livello, con un tutor. Se ti riconosci, vieni a provare: la prima sessione è gratis. Link in bio.";

export const UGC_POSTS: { slot: string; content: FamiliareContent; hook: string; caption: string }[] = [
  { slot: "2026-W51-d2-ig2", content: { photo: "/photos/ugc/letto.jpg", quote: "Non voglio solo allenare il mio inglese. Voglio parlare di *cose interessanti.*" },
    hook: "Non voglio solo allenare il mio inglese", caption: `Allenarsi va bene. Ma l'inglese si sveglia davvero quando hai qualcosa da dire e qualcuno con cui dirlo.\n\n${CTA}` },
  { slot: "2026-W51-d5-ig2", content: { photo: "/photos/ugc/divano.jpg", quote: "Non cerco un corso. Cerco *persone con cui parlare.*" },
    hook: "Non cerco un corso", caption: `Grammatica ne hai fatta abbastanza. Quello che manca è una conversazione vera, ogni settimana.\n\n${CTA}` },
  { slot: "2026-W52-d1-ig2", content: { photo: "/photos/ugc/scrivania.jpg", quote: "Il mio inglese c'è. Mi manca *l'occasione di usarlo.*" },
    hook: "Il mio inglese c'è", caption: `Lo capisci, lo leggi, lo scrivi. Poi passano settimane senza dirlo ad alta voce. Ti suona familiare?\n\n${CTA}` },
  { slot: "2026-W52-d3-ig2", content: { photo: "/photos/ugc/tram.jpg", quote: "Mi manca parlare inglese con *persone vere,* non con un'app." },
    hook: "Con persone vere, non con un'app", caption: `Le app sono utili. Ma una risata, un'opinione diversa, una domanda che non ti aspetti: quelle le trovi solo con le persone.\n\n${CTA}` },
  { slot: "2026-W52-d6-ig2", content: { photo: "/photos/ugc/palestra.jpg", quote: "Lo parlavo ogni giorno all'estero. Adesso *non voglio perderlo.*" },
    hook: "Lo parlavo ogni giorno all'estero", caption: `Come i muscoli: se non lo usi, si spegne. Un'ora a settimana basta per tenerlo vivo.\n\n${CTA}` },
  { slot: "2026-W53-d3-ig2", content: { photo: "/photos/ugc/cane.jpg", quote: "Voglio parlare di lavoro, viaggi e idee. *In inglese.*" },
    hook: "Lavoro, viaggi e idee. In inglese.", caption: `Smart working, una casa in affitto all'estero, le cose su cui non risparmieresti mai: ogni settimana un tema diverso, di cui hai davvero qualcosa da dire.\n\n${CTA}` },
  { slot: "2026-W53-d4-ig2", content: { photo: "/photos/ugc/bar.jpg", quote: "Mi piacciono le conversazioni che ti fanno *cambiare idea.* Anche in inglese." },
    hook: "Conversazioni che ti fanno cambiare idea", caption: `Il bello di parlare con persone nuove: arrivi con un'opinione, esci con due.\n\n${CTA}` },
  { slot: "2026-W53-d7-ig2", content: { photo: "/photos/ugc/cucina.jpg", quote: "In italiano ho sempre qualcosa da dire. *In inglese voglio dirlo uguale.*" },
    hook: "In italiano ho sempre qualcosa da dire", caption: `Le idee ce le hai già. Manca solo il posto dove dirle anche in inglese.\n\n${CTA}` },
];
