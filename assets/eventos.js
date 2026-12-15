const EVENTOS = {
 "2027-03": {
  "g": "https://calendar.google.com/calendar/render?action=TEMPLATE&text=Guatemala%20Tech%20Leaders%20Espa%C3%B1a%20%C2%B7%20Encuentro&dates=20270318T180000Z/20270318T193000Z&details=Encuentro%20de%20Guatemala%20Tech%20Leaders%20Espa%C3%B1a.%20Presencial%20en%20Madrid%20o%20por%20enlace%20online.%20Ap%C3%BAntate%20para%20recibir%20la%20sede%20y%20el%20enlace%3A%20https%3A//502tech34.prat-cas.com/apuntate.html&location=Madrid%20%28sede%20por%20confirmar%29%20y%20online",
  "o": "https://outlook.live.com/calendar/0/deeplink/compose?path=%2Fcalendar%2Faction%2Fcompose&rru=addevent&subject=Guatemala%20Tech%20Leaders%20Espa%C3%B1a%20%C2%B7%20Encuentro&startdt=2027-03-18T18%3A00%3A00Z&enddt=2027-03-18T19%3A30%3A00Z&body=Encuentro%20de%20Guatemala%20Tech%20Leaders%20Espa%C3%B1a.%20Presencial%20en%20Madrid%20o%20por%20enlace%20online.%20Ap%C3%BAntate%20para%20recibir%20la%20sede%20y%20el%20enlace%3A%20https%3A//502tech34.prat-cas.com/apuntate.html&location=Madrid%20%28sede%20por%20confirmar%29%20y%20online",
  "i": "./assets/cal/encuentro-2027-03.ics",
  "t": "18 de marzo"
 },
 "2027-06": {
  "g": "https://calendar.google.com/calendar/render?action=TEMPLATE&text=Guatemala%20Tech%20Leaders%20Espa%C3%B1a%20%C2%B7%20Encuentro&dates=20270617T170000Z/20270617T183000Z&details=Encuentro%20de%20Guatemala%20Tech%20Leaders%20Espa%C3%B1a.%20Presencial%20en%20Madrid%20o%20por%20enlace%20online.%20Ap%C3%BAntate%20para%20recibir%20la%20sede%20y%20el%20enlace%3A%20https%3A//502tech34.prat-cas.com/apuntate.html&location=Madrid%20%28sede%20por%20confirmar%29%20y%20online",
  "o": "https://outlook.live.com/calendar/0/deeplink/compose?path=%2Fcalendar%2Faction%2Fcompose&rru=addevent&subject=Guatemala%20Tech%20Leaders%20Espa%C3%B1a%20%C2%B7%20Encuentro&startdt=2027-06-17T17%3A00%3A00Z&enddt=2027-06-17T18%3A30%3A00Z&body=Encuentro%20de%20Guatemala%20Tech%20Leaders%20Espa%C3%B1a.%20Presencial%20en%20Madrid%20o%20por%20enlace%20online.%20Ap%C3%BAntate%20para%20recibir%20la%20sede%20y%20el%20enlace%3A%20https%3A//502tech34.prat-cas.com/apuntate.html&location=Madrid%20%28sede%20por%20confirmar%29%20y%20online",
  "i": "./assets/cal/encuentro-2027-06.ics",
  "t": "17 de junio"
 },
 "2027-12": {
  "g": "https://calendar.google.com/calendar/render?action=TEMPLATE&text=Guatemala%20Tech%20Leaders%20Espa%C3%B1a%20%C2%B7%20Encuentro&dates=20271216T180000Z/20271216T193000Z&details=Encuentro%20de%20Guatemala%20Tech%20Leaders%20Espa%C3%B1a.%20Presencial%20en%20Madrid%20o%20por%20enlace%20online.%20Ap%C3%BAntate%20para%20recibir%20la%20sede%20y%20el%20enlace%3A%20https%3A//502tech34.prat-cas.com/apuntate.html&location=Madrid%20%28sede%20por%20confirmar%29%20y%20online",
  "o": "https://outlook.live.com/calendar/0/deeplink/compose?path=%2Fcalendar%2Faction%2Fcompose&rru=addevent&subject=Guatemala%20Tech%20Leaders%20Espa%C3%B1a%20%C2%B7%20Encuentro&startdt=2027-12-16T18%3A00%3A00Z&enddt=2027-12-16T19%3A30%3A00Z&body=Encuentro%20de%20Guatemala%20Tech%20Leaders%20Espa%C3%B1a.%20Presencial%20en%20Madrid%20o%20por%20enlace%20online.%20Ap%C3%BAntate%20para%20recibir%20la%20sede%20y%20el%20enlace%3A%20https%3A//502tech34.prat-cas.com/apuntate.html&location=Madrid%20%28sede%20por%20confirmar%29%20y%20online",
  "i": "./assets/cal/encuentro-2027-12.ics",
  "t": "16 de diciembre"
 }
};

/* Datos de cada encuentro: kit de difusión, nota de prensa y página del encuentro (encuentro-AAAA-MM.html).
   - sede / anfitrion: rellenar cuando se confirmen.
   - lema / entrada: el lema propio de cada encuentro y una frase que lo acompaña.
     (502 Conecta, 502 Transforma y 502 Trasciende son las líneas permanentes de la iniciativa, no lemas de encuentro.)
   - lecturas: enlaces recomendados para llegar con contexto. Formato:
       { titulo: "Título", fuente: "Quién lo publica", url: "https://..." }   */
Object.assign(EVENTOS["2027-03"], {
  orden: "primer", fecha: "2027-03-18", dia: "18", mes: "marzo", anio: "2027", sede: "", anfitrion: "",
  lema: "Que se note el 502.",
  entrada: "El primer encuentro del año. Que se vea cuánto talento guatemalteco hay en la tecnología de España.",
  enfoque: "Poner rostro al talento que ya forma parte del ecosistema tecnológico español. Conocer las trayectorias de otros profesionales, descubrir intereses comunes y empezar a construir relaciones de confianza.",
  lecturas: []
});
Object.assign(EVENTOS["2027-06"], {
  orden: "segundo", fecha: "2027-06-17", dia: "17", mes: "junio", anio: "2027", sede: "", anfitrion: "",
  lema: "Hagamos que suceda.",
  entrada: "De conocernos a hacer cosas juntos: apoyarnos, abrir puertas y compartir lo que sabemos.",
  enfoque: "Explorar cómo convertir las conexiones profesionales en colaboración: compartir aprendizajes, contrastar retos tecnológicos y descubrir posibilidades de apoyarnos entre pares.",
  lecturas: []
});
Object.assign(EVENTOS["2027-12"], {
  orden: "tercer", fecha: "2027-12-16", dia: "16", mes: "diciembre", anio: "2027", sede: "", anfitrion: "",
  lema: "Esto apenas empieza.",
  entrada: "Cerramos el año con lo que hemos construido y la mirada puesta en lo que viene.",
  enfoque: "Compartir lo aprendido durante el año, reconocer los vínculos construidos y conversar sobre las posibilidades que queremos explorar en el siguiente ciclo.",
  lecturas: []
});
