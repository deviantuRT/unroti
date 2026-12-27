// INSTÄLLNINGAR – det här är filen du ändrar i.
// Text står inom "citattecken". Siffror står utan. Tomt värde = "" eller null.
window.INSTALLNINGAR = {
  // Hit skickas beställningarna.
  epost: "kontakt@unroti.se",

  // Ditt Swishnummer, bara siffror. Exempel: "1231234567"
  // Så länge det är tomt nämns inte Swish, och kunden får veta att
  // betalningsuppgifter kommer i ditt svar. Fyll i nummer OCH frakt för att visa Swish direkt.
  swishNummer: "",
  swishMottagare: "unroti",

  // Fraktkostnad i kronor. Exempel: 59
  // Så länge det står null får kunden veta att du återkommer med totalsumman.
  frakt: 59,
  // Fri frakt från så här många lampor. null = aldrig fri frakt.
  friFraktAntal: 6,

  // Mängdrabatt på hela beställningen. Skriv [] för att stänga av.
  rabatter: [
    { fran: 600, procent: 10 },
    { fran: 1200, procent: 20 }
  ],

  // Valfritt: adress till en formulärtjänst (t.ex. Formspree) som skickar
  // beställningen direkt, utan att kundens mailprogram öppnas. Tomt = kundens mailprogram.
  formularAdress: ""
};
