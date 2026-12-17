// i18n.js — the languages of the app: English (the text in the files), and
// Spanish, French and Portuguese (the lists below, by English text).
//
//   t("Some text")                       the text in the current language
//   t("Hello {name}", { name: "Ana" })   with values filled in
//   I18N.count(3, "photo")               "3 photos" / "3 fotos" (looks up "photo" or "photos")
//   I18N.num(1234), I18N.num(2.75, 1)    a number written the local way ("2.8" / "2,8")
//
// In index.html:  data-i18n                       the element's text is translated
//                 data-i18n-attr="title alt"      those attributes are translated
//                 data-i18n-src="images/a.gif"    a picture with text in it: a-es.gif, a-fr.gif…
//
// The language starts as the device's when the app has it (Spanish, French,
// Portuguese), English otherwise. The globe button on the map opens a menu to
// change it; the choice is kept on the device. A "wamaps-language" event
// tells the other scripts.
//
// To add a language: add its list next to ES (same texts), then its code to
// LISTS and its name to NAMES.

const I18N = (() => {
	const STORE = "wamaps-language";

	const ES = {
		/* ---- page ---- */
		"WhatsApp Maps – Private community maps": "WhatsApp Maps – Mapas comunitarios privados",
		"📶 You're offline. Some features may be limited.": "📶 Estás sin conexión. Algunas funciones pueden estar limitadas.",
		"Online": "En línea",
		"Offline": "Sin conexión",
		"Drop your file here": "Suelta tu archivo aquí",
		"Your map is loading": "Tu mapa se está cargando",
		"Switch to dark map": "Cambiar a mapa oscuro",
		"Switch to satellite view": "Cambiar a vista de satélite",
		"Switch to street map": "Cambiar a mapa de calles",
		"WAMaps works best on Chrome or Edge browsers.": "WAMaps funciona mejor en los navegadores Chrome o Edge.",

		/* ---- bottom buttons ---- */
		"Create": "Crear",
		"Create another WhatsApp Map": "Crear otro WhatsApp Map",
		"Share": "Compartir",
		"Report": "Informe",
		"Map": "Mapa",
		"Close": "Cerrar",

		/* ---- "Create" window ---- */
		"“WhatsApp Maps are private community maps made with WhatsApp”": "“WhatsApp Maps son mapas comunitarios privados hechos con WhatsApp”",
		"Install app": "Instalar app",
		"Import chat": "Importar chat",
		"Open demo map": "Abrir mapa demo",
		"Open demo report": "Abrir informe demo",
		"📲 To install the app, tap Share and then “Add to Home Screen”.": "📲 Para instalar la app, toca Compartir y luego “Añadir a pantalla de inicio”.",
		"What is this?": "¿Qué es esto?",
		"How do I export and import a WhatsApp chat?": "¿Cómo exporto e importo un chat de WhatsApp?",
		"Where are you exporting the chat?": "¿Desde dónde exportas el chat?",
		"📱 On mobile": "📱 En el móvil",
		"💻 On PC": "💻 En el PC",
		"📲 Install this app first": "📲 Primero instala esta app",
		"On mobile: open the WhatsApp group, tap the three dots, More, Export chat, With media, then send it to the WhatsApp Maps app.":
			"En el móvil: abre el grupo de WhatsApp, selecciona los tres puntos, Más, Exportar chat, Incluir archivos, y envíalo a la app WhatsApp Maps.",
		"On PC: open the WhatsApp group, tap the three dots, More, Export chat, With media, send the ZIP file to yourself, then on your computer tap Import chat and pick the ZIP.":
			"En el PC: abre el grupo de WhatsApp, selecciona los tres puntos, Más, Exportar chat, Incluir archivos, envíate el archivo ZIP y, en tu ordenador, pulsa Importar chat y elige el ZIP.",
		"How do people collect map data in WhatsApp?": "¿Cómo se recogen datos de mapa en WhatsApp?",
		"In the group chat, tap the clip, tap Location and send your current location (not live location), then take a photo.":
			"En el chat del grupo, selecciona el clip, selecciona Ubicación y envía tu ubicación actual (no la ubicación en tiempo real); después haz una foto.",
		"Only you can see the chats that you import here.": "Solo tú puedes ver los chats que importas aquí.",
		"Check the code": "Revisa el código",
		"To learn how it works, read": "Para saber cómo funciona, lee",
		"To learn why WhatsApp Maps exists, read": "Para saber por qué existe WhatsApp Maps, lee",
		"and": "y",
		"Get in touch": "Contáctanos",
		"Support": "Soporte",
		"WhatsApp™ is a trademark of Meta. WhatsApp Maps is an independent project.": "WhatsApp™ es una marca registrada de Meta. WhatsApp Maps es un proyecto independiente.",
		"Your name": "Tu nombre",
		"Your email": "Tu correo electrónico",
		"Your organisation (optional)": "Tu organización (opcional)",
		"Your message": "Tu mensaje",
		"Back": "Atrás",
		"Send message": "Enviar mensaje",
		"Sending…": "Enviando…",
		"New contact from WhatsApp Maps": "Nuevo contacto desde WhatsApp Maps",
		"Thank you. We'll get back to you shortly.": "Gracias. Te responderemos pronto.",
		"Something went wrong. Please try again in a moment.": "Algo ha fallado. Inténtalo de nuevo en un momento.",

		/* ---- importing ---- */
		"Please drop a valid file (.zip, .txt, .geojson, .json) or image files.": "Suelta un archivo válido (.zip, .txt, .geojson, .json) o imágenes.",
		"This file could not be opened as a ZIP. It may be incomplete or not a real ZIP file. Export the chat again from WhatsApp (\"With media\") and import the .zip file it creates.":
			"Este archivo no se pudo abrir como ZIP. Puede estar incompleto o no ser un ZIP real. Exporta el chat de nuevo desde WhatsApp (“Incluir archivos”) e importa el archivo .zip que se crea.",
		"This ZIP has no WhatsApp chat in it. Import the .zip file that WhatsApp creates when you export a chat.":
			"Este ZIP no contiene ningún chat de WhatsApp. Importa el archivo .zip que crea WhatsApp al exportar un chat.",
		"The chat in this ZIP could not be read.": "No se pudo leer el chat de este ZIP.",
		"Sorry, the demo chat could not be opened. Please try again later.": "No se pudo abrir el chat de demostración. Inténtalo más tarde.",
		"The shared file could not be read. Please use \"Import chat\" instead.": "No se pudo leer el archivo compartido. Usa “Importar chat”.",

		/* ---- map popups ---- */
		"No data to display or parsing error. ": "No hay datos que mostrar o hubo un error de lectura. ",
		"Contact us": "Contáctanos",
		"Edit observation": "Editar observación",
		"Save": "Guardar",
		"Cancel": "Cancelar",
		"Date: {date}": "Fecha: {date}",
		"Observer: {name}": "Observador: {name}",
		"Coordinates:": "Coordenadas:",
		"Direction:": "Dirección:",
		"not recorded": "no registrada",
		"Delete": "Eliminar",
		"Delete this point": "Eliminar este punto",
		"Are you sure you want to delete this point?": "¿Seguro que quieres eliminar este punto?",
		"Feature image {n}": "Imagen {n} del punto",
		"📍 Map pin": "📍 Pin en el mapa",
		"The sender moved the pin on the map by hand: this is a chosen place, not their own location.": "Quien lo envió movió el pin en el mapa a mano: es un lugar elegido, no su propia ubicación.",

		/* ---- "Share map" ---- */
		"Share map": "Compartir mapa",
		"Anonymise group members’ names": "Anonimizar los nombres de los miembros del grupo",
		"Shared with city names, like “Paris-1234”. Your own map keeps the real names.": "Se comparte con nombres de ciudades, como “Paris-1234”. Tu propio mapa conserva los nombres reales.",
		"Shared with the names in the chat.": "Se comparte con los nombres del chat.",
		"Generate link": "Generar enlace",
		"Customise": "Personalizar",
		"Data points on the map": "Puntos de datos en el mapa",
		"Off: the map only shows the area.": "Desactivado: el mapa solo muestra el área.",
		"The text at the top of the report.": "El texto al principio del informe.",
		"The charts, and the “When it happened” and “What people wrote” slides.": "Los gráficos y las diapositivas “Cuándo ocurrió” y “Lo que se escribió”.",
		"Observer names": "Nombres de observadores",
		"In the report: the chart of points per observer and the name under each photo.": "En el informe: el gráfico de puntos por observador y el nombre bajo cada foto.",
		"Date under each photo": "Fecha bajo cada foto",
		"Message under each photo": "Mensaje bajo cada foto",
		"Coordinates under each photo": "Coordenadas bajo cada foto",
		"Map of the area of the data points": "Mapa del área de los puntos de datos",
		"Encrypting your map": "Cifrando tu mapa",
		"Encrypting your map… {percent}%": "Cifrando tu mapa… {percent}%",
		"Your link is ready.": "Tu enlace está listo.",
		"Copy the link": "Copiar el enlace",
		"Copied": "Copiado",
		"Share map link": "Compartir enlace del mapa",
		"You are offline. Connect to the internet to share the map as a link.": "Estás sin conexión. Conéctate a internet para compartir el mapa como enlace.",
		"The map could not be encrypted and uploaded. Check your connection and try again.": "No se pudo cifrar y subir el mapa. Revisa tu conexión e inténtalo de nuevo.",
		"🗺️ Open this WhatsApp Map 👇": "🗺️ Abre este WhatsApp Map 👇",
		"🗺️ Open this {name} WhatsApp Map 👇": "🗺️ Abre este WhatsApp Map de {name} 👇",
		"🔒 End-to-end encrypted": "🔒 Cifrado de extremo a extremo",
		"Only the people you share the map link with can view your map. Not even we can view your map.": "Solo las personas con las que compartas el enlace del mapa pueden ver tu mapa. Ni siquiera nosotros podemos ver tu mapa.",
		"🔒🔒 Need even more privacy?": "🔒🔒 ¿Necesitas aún más privacidad?",
		"Download your map, share it via WhatsApp, and ask others to import it to view it.": "Descarga tu mapa, compártelo por WhatsApp y pide a los demás que lo importen para verlo.",
		"Download ZIP": "Descargar ZIP",
		"Download GeoJSON": "Descargar GeoJSON",
		"Download CSV": "Descargar CSV",
		"A ZIP file with the GeoJSON and the photos": "Un archivo ZIP con el GeoJSON y las fotos",
		"The map data, without the photos": "Los datos del mapa, sin las fotos",
		"One row per data point, for spreadsheets": "Una fila por punto de datos, para hojas de cálculo",
		"ZIP file downloaded. Attach it to a WhatsApp chat or group.": "Archivo ZIP descargado. Adjúntalo a un chat o grupo de WhatsApp.",
		"{format} file downloaded.": "Archivo {format} descargado.",
		"Disclaimer": "Aviso legal",
		"We have made every effort to develop an app that converts WhatsApp chats and photos into maps and reports with the highest possible accuracy. However, we cannot accept responsibility for any errors, omissions, or inconsistencies that may occur. Please always make your own judgement about the accuracy of the maps and reports and validate the information using other sources. While we take data privacy and security seriously, we cannot be held responsible for any misuse of data shared via the app. If you encounter any issues or have feedback, please reach out.":
			"Hemos hecho todo lo posible por desarrollar una app que convierte chats y fotos de WhatsApp en mapas e informes con la mayor precisión posible. Sin embargo, no podemos aceptar responsabilidad por los errores, omisiones o incoherencias que puedan producirse. Valora siempre por ti mismo la precisión de los mapas e informes y contrasta la información con otras fuentes. Aunque nos tomamos en serio la privacidad y la seguridad de los datos, no podemos hacernos responsables del mal uso de los datos compartidos a través de la app. Si encuentras algún problema o tienes comentarios, escríbenos.",
		"We use Plausible, a privacy-friendly analytics service that sets no cookies, to count visits and how often each feature is used (for example, how many map links are generated). It never receives your maps, chats, photos, names or map links.":
			"Usamos Plausible, un servicio de analítica respetuoso con la privacidad y sin cookies, para contar las visitas y cuántas veces se usa cada función (por ejemplo, cuántos enlaces de mapa se generan). Nunca recibe tus mapas, chats, fotos, nombres ni enlaces de mapa.",

		/* ---- private map link without its key ---- */
		"🔒 This map is private": "🔒 Este mapa es privado",
		"This link is missing its key. Paste the full link, or the whole WhatsApp message it came in: only the key is used, and it never leaves this device.":
			"A este enlace le falta su clave. Pega el enlace completo o el mensaje de WhatsApp en el que llegó: solo se usa la clave, y nunca sale de este dispositivo.",
		"Paste the link or the message here": "Pega aquí el enlace o el mensaje",
		"The message or the key": "El mensaje o la clave",
		"Paste": "Pegar",
		"Open map": "Abrir mapa",
		"Not now": "Ahora no",
		"Opening the map…": "Abriendo el mapa…",
		"There is no key in that text. Copy the full link or the whole WhatsApp message and paste it here.": "No hay ninguna clave en ese texto. Copia el enlace completo o todo el mensaje de WhatsApp y pégalo aquí.",
		"That key does not open this map. Paste the full link you received.": "Esa clave no abre este mapa. Pega el enlace completo que recibiste.",
		"This map is no longer available. Ask the sender to share it again.": "Este mapa ya no está disponible. Pide a quien te lo envió que lo comparta de nuevo.",
		"The map could not be loaded. Check your connection and try again.": "No se pudo cargar el mapa. Revisa tu conexión e inténtalo de nuevo.",
		"Paste was not allowed. Press and hold in the box, then tap Paste.": "No se permitió pegar. Mantén pulsado el cuadro y toca Pegar.",

		/* ---- "Share report" ---- */
		"Share report": "Compartir informe",
		"Social media format": "Formato para redes sociales",
		"Preparing the slides": "Preparando las diapositivas",
		"Preparing the slides… {percent}%": "Preparando las diapositivas… {percent}%",
		"Share on Instagram": "Compartir en Instagram",
		"Share on Facebook": "Compartir en Facebook",
		"Share on TikTok": "Compartir en TikTok",
		"Share on LinkedIn": "Compartir en LinkedIn",
		"PDF format": "Formato PDF",
		"Share the PDF on WhatsApp": "Compartir el PDF por WhatsApp",
		"Download PDF": "Descargar PDF",
		"Preparing PDF…": "Preparando PDF…",
		"The PDF tools could not be loaded. Check your internet connection and reload the page.": "No se pudieron cargar las herramientas de PDF. Revisa tu conexión a internet y recarga la página.",
		"Sorry, the PDF could not be created.": "No se pudo crear el PDF.",
		"The PDF is ready. Tap the WhatsApp button again to share it.": "El PDF está listo. Toca de nuevo el botón de WhatsApp para compartirlo.",
		"📄 {name}: WhatsApp Maps report (PDF attached)": "📄 {name}: informe de WhatsApp Maps (PDF adjunto)",
		"PDF downloaded. Attach it to your chat in WhatsApp.": "PDF descargado. Adjúntalo a tu chat de WhatsApp.",
		"Building your report": "Creando tu informe",
		"Building your report…": "Creando tu informe…",
		"Building your report… {percent}%": "Creando tu informe… {percent}%",
		"Sorry, the report could not be built.": "No se pudo crear el informe.",

		/* ---- the report ---- */
		"Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec": "ene feb mar abr may jun jul ago sep oct nov dic",
		"Mon Tue Wed Thu Fri Sat Sun": "lun mar mié jue vie sáb dom",
		"Mondays Tuesdays Wednesdays Thursdays Fridays Saturdays Sundays": "lunes martes miércoles jueves viernes sábados domingos",
		"data point": "punto de datos",
		"data points": "puntos de datos",
		"point": "punto",
		"points": "puntos",
		"observer": "observador",
		"observers": "observadores",
		"photo": "foto",
		"photos": "fotos",
		"active day": "día activo",
		"active days": "días activos",
		"slide": "diapositiva",
		"slides": "diapositivas",
		"Unknown": "Desconocido",
		"This map has no data points yet.": "Este mapa aún no tiene puntos de datos.",
		"“{name}” contains {points} shared by {observers}": "“{name}” reúne {points} de {observers}",
		" on {date}": " el {date}",
		" between {first} and {last}, on {days}": " entre el {first} y el {last}, en {days}",
		"The most active observer was {name}, with {points} ({percent}% of the map).": "El observador más activo fue {name}, con {points} ({percent}% del mapa).",
		"The busiest day was {date} ({points}); contributions are most frequent on {weekday} and around {hour}:00.":
			"El día con más actividad fue el {date} ({points}); las contribuciones son más frecuentes los {weekday} y sobre las {hour}:00.",
		"{photos} is attached to {points}": "{photos} está adjunta a {points}",
		"{photos} are attached to {points}": "{photos} están adjuntas a {points}",
		"{points} has a written observation": "{points} tiene una observación escrita",
		"{points} have a written observation": "{points} tienen una observación escrita",
		"{attached}, and {written}.": "{attached}, y {written}.",
		"No photos are attached; {written}.": "No hay fotos adjuntas; {written}.",
		"The points span about {distance} from corner to corner of the mapped area.": "Los puntos abarcan unos {distance} de esquina a esquina de la zona cartografiada.",
		"WhatsApp Maps report": "Informe de WhatsApp Maps",
		"Generated on {date}": "Generado el {date}",
		"Data point": "Punto de datos",
		"Data points": "Puntos de datos",
		"Observer": "Observador",
		"Observers": "Observadores",
		"Photo": "Foto",
		"Photos": "Fotos",
		"Active day": "Día activo",
		"Active days": "Días activos",
		"Area span": "Extensión",
		"Points per active day": "Puntos por día activo",
		"Period covered: {period}": "Periodo cubierto: {period}",
		"Summary": "Resumen",
		"Map of all data points": "Mapa de todos los puntos de datos",
		"{points} · latitude {minLat} to {maxLat}, longitude {minLng} to {maxLng}": "{points} · latitud {minLat} a {maxLat}, longitud {minLng} a {maxLng}",
		" · Basemap © {source}OpenStreetMap contributors": " · Mapa base © {source}colaboradores de OpenStreetMap",
		" · Basemap unavailable": " · Mapa base no disponible",
		"Statistics": "Estadísticas",
		"Others ({n})": "Otros ({n})",
		"Points per observer": "Puntos por observador",
		"Observer names are anonymised.": "Los nombres de los observadores están anonimizados.",
		"Points per day": "Puntos por día",
		"Points per month": "Puntos por mes",
		"Points per year": "Puntos por año",
		"points per day": "puntos por día",
		"points per month": "puntos por mes",
		"points per year": "puntos por año",
		"Points by hour of day": "Puntos por hora del día",
		"Points by day of week": "Puntos por día de la semana",
		"Most used words": "Palabras más usadas",
		"From the written observations.": "De las observaciones escritas.",
		"Most used emoji": "Emojis más usados",
		"The photos are not available — import the chat ZIP exported “with media” to include them.": "Las fotos no están disponibles: importa el ZIP del chat exportado “con archivos” para incluirlas.",
		"This map has no photos.": "Este mapa no tiene fotos.",
		"Showing {shown} of {total} photos.": "Se muestran {shown} de {total} fotos.",
		"Photo from the chat": "Foto del chat",
		"Made with WhatsApp Maps.": "Hecho con WhatsApp Maps.",
		"WhatsApp Maps report  ·  Page {page} of {pages}": "Informe de WhatsApp Maps  ·  Página {page} de {pages}",

		/* ---- the slides for social media ---- */
		"A MAP MADE FROM A WHATSAPP CHAT": "UN MAPA HECHO CON UN CHAT DE WHATSAPP",
		"In numbers": "En cifras",
		"When it happened": "Cuándo ocurrió",
		"Busiest day": "Día con más actividad",
		"Most active": "Más actividad",
		"{weekday}, around {hour}:00": "Los {weekday}, sobre las {hour}:00",
		"What people wrote": "Lo que se escribió",
		"Private community maps": "Mapas comunitarios privados",
		"Free and open-source. Your chat is processed in your browser.": "Gratis y de código abierto. Tu chat se procesa en tu navegador.",
		"Slide {n}": "Diapositiva {n}",
		"LinkedIn turns a PDF into a swipeable carousel. Download this PDF ({slides}), start a post, choose “Add a document” and upload it.":
			"LinkedIn convierte un PDF en un carrusel deslizable. Descarga este PDF ({slides}), empieza una publicación, elige “Añadir un documento” y súbelo.",
		"A carousel of {slides} (4:5). On a phone, tap Share and pick Instagram; or download the images and add them to a new post in this order.":
			"Un carrusel de {slides} (4:5). En el móvil, toca Compartir y elige Instagram; o descarga las imágenes y añádelas a una nueva publicación en este orden.",
		"{count} square images for a Facebook post. Share them, or download them and add them to a new post in this order.":
			"{count} imágenes cuadradas para una publicación de Facebook. Compártelas, o descárgalas y añádelas a una nueva publicación en este orden.",
		"{slides} in vertical format (9:16) for a TikTok photo post: upload them in this order, then pick a sound. They also work as Instagram or WhatsApp stories.":
			"{slides} en formato vertical (9:16) para una publicación de fotos en TikTok: súbelas en este orden y elige un sonido. También sirven como historias de Instagram o estados de WhatsApp.",
		"PDF downloaded. In LinkedIn, start a post and add it as a document.": "PDF descargado. En LinkedIn, empieza una publicación y añádelo como documento.",
		"{count} images downloaded as a ZIP. Add them to a new {network} post in order.": "{count} imágenes descargadas en un ZIP. Añádelas en orden a una nueva publicación de {network}.",
		"Sorry, the slides could not be prepared. Please try again.": "No se pudieron preparar las diapositivas. Inténtalo de nuevo.",
		"Language": "Idioma",
		"WhatsApp™ is a trademark of Meta.": "WhatsApp™ es una marca registrada de Meta.",
		"WhatsApp Maps is an independent project.": "WhatsApp Maps es un proyecto independiente.",
		" · yellow: map pins": " · amarillo: pines en el mapa",
	};

	// French: the same texts, in the same order as ES
	const FR = {
		"WhatsApp Maps – Private community maps": "WhatsApp Maps – Cartes communautaires privées",
		"📶 You're offline. Some features may be limited.": "📶 Vous êtes hors ligne. Certaines fonctions peuvent être limitées.",
		"Online": "En ligne",
		"Offline": "Hors ligne",
		"Drop your file here": "Déposez votre fichier ici",
		"Your map is loading": "Votre carte se charge",
		"Switch to dark map": "Passer à la carte sombre",
		"Switch to satellite view": "Passer à la vue satellite",
		"Switch to street map": "Passer au plan des rues",
		"WAMaps works best on Chrome or Edge browsers.": "WAMaps fonctionne mieux avec les navigateurs Chrome ou Edge.",
		"Create": "Créer",
		"Create another WhatsApp Map": "Créer une autre WhatsApp Map",
		"Share": "Partager",
		"Report": "Rapport",
		"Map": "Carte",
		"Close": "Fermer",
		"“WhatsApp Maps are private community maps made with WhatsApp”": "« Les WhatsApp Maps sont des cartes communautaires privées faites avec WhatsApp »",
		"Install app": "Installer l’app",
		"Import chat": "Importer la discussion",
		"Open demo map": "Ouvrir la carte démo",
		"Open demo report": "Ouvrir le rapport démo",
		"📲 To install the app, tap Share and then “Add to Home Screen”.": "📲 Pour installer l’app, touchez Partager puis « Sur l’écran d’accueil ».",
		"What is this?": "Qu’est-ce que c’est ?",
		"How do I export and import a WhatsApp chat?": "Comment exporter et importer une discussion WhatsApp ?",
		"Where are you exporting the chat?": "D’où exportez-vous la discussion ?",
		"📱 On mobile": "📱 Sur mobile",
		"💻 On PC": "💻 Sur PC",
		"📲 Install this app first": "📲 Installez d’abord cette app",
		"On mobile: open the WhatsApp group, tap the three dots, More, Export chat, With media, then send it to the WhatsApp Maps app.": "Sur mobile : ouvrez le groupe WhatsApp, touchez les trois points, Plus, Exporter discussion, Inclure les médias, puis envoyez-la à l’app WhatsApp Maps.",
		"On PC: open the WhatsApp group, tap the three dots, More, Export chat, With media, send the ZIP file to yourself, then on your computer tap Import chat and pick the ZIP.": "Sur PC : ouvrez le groupe WhatsApp, touchez les trois points, Plus, Exporter discussion, Inclure les médias, envoyez-vous le fichier ZIP, puis sur votre ordinateur cliquez sur Importer la discussion et choisissez le ZIP.",
		"How do people collect map data in WhatsApp?": "Comment collecter des données cartographiques dans WhatsApp ?",
		"In the group chat, tap the clip, tap Location and send your current location (not live location), then take a photo.": "Dans la discussion du groupe, touchez le trombone, touchez Localisation et envoyez votre position actuelle (pas la position en direct), puis prenez une photo.",
		"Only you can see the chats that you import here.": "Vous seul pouvez voir les discussions que vous importez ici.",
		"Check the code": "Voir le code",
		"To learn how it works, read": "Pour savoir comment ça marche, lisez",
		"To learn why WhatsApp Maps exists, read": "Pour savoir pourquoi WhatsApp Maps existe, lisez",
		"and": "et",
		"Get in touch": "Nous contacter",
		"Support": "Assistance",
		"WhatsApp™ is a trademark of Meta. WhatsApp Maps is an independent project.": "WhatsApp™ est une marque de Meta. WhatsApp Maps est un projet indépendant.",
		"Your name": "Votre nom",
		"Your email": "Votre e-mail",
		"Your organisation (optional)": "Votre organisation (facultatif)",
		"Your message": "Votre message",
		"Back": "Retour",
		"Send message": "Envoyer le message",
		"Sending…": "Envoi…",
		"New contact from WhatsApp Maps": "Nouveau contact depuis WhatsApp Maps",
		"Thank you. We'll get back to you shortly.": "Merci. Nous vous répondrons rapidement.",
		"Something went wrong. Please try again in a moment.": "Une erreur s’est produite. Réessayez dans un instant.",
		"Please drop a valid file (.zip, .txt, .geojson, .json) or image files.": "Déposez un fichier valide (.zip, .txt, .geojson, .json) ou des images.",
		"This file could not be opened as a ZIP. It may be incomplete or not a real ZIP file. Export the chat again from WhatsApp (\"With media\") and import the .zip file it creates.": "Ce fichier n’a pas pu être ouvert comme un ZIP. Il est peut-être incomplet ou n’est pas un vrai fichier ZIP. Exportez de nouveau la discussion depuis WhatsApp (« Inclure les médias ») et importez le fichier .zip créé.",
		"This ZIP has no WhatsApp chat in it. Import the .zip file that WhatsApp creates when you export a chat.": "Ce ZIP ne contient aucune discussion WhatsApp. Importez le fichier .zip que WhatsApp crée lorsque vous exportez une discussion.",
		"The chat in this ZIP could not be read.": "La discussion de ce ZIP n’a pas pu être lue.",
		"Sorry, the demo chat could not be opened. Please try again later.": "La démo n’a pas pu être ouverte. Réessayez plus tard.",
		"The shared file could not be read. Please use \"Import chat\" instead.": "Le fichier partagé n’a pas pu être lu. Utilisez plutôt « Importer la discussion ».",
		"No data to display or parsing error. ": "Aucune donnée à afficher ou erreur de lecture. ",
		"Contact us": "Nous contacter",
		"Edit observation": "Modifier l’observation",
		"Save": "Enregistrer",
		"Cancel": "Annuler",
		"Date: {date}": "Date : {date}",
		"Observer: {name}": "Observateur : {name}",
		"Coordinates:": "Coordonnées :",
		"Direction:": "Direction :",
		"not recorded": "non enregistrée",
		"Delete": "Supprimer",
		"Delete this point": "Supprimer ce point",
		"Are you sure you want to delete this point?": "Voulez-vous vraiment supprimer ce point ?",
		"Feature image {n}": "Image {n} du point",
		"📍 Map pin": "📍 Repère placé sur la carte",
		"The sender moved the pin on the map by hand: this is a chosen place, not their own location.": "L’expéditeur a déplacé le repère à la main sur la carte : c’est un lieu choisi, pas sa propre position.",
		"Share map": "Partager la carte",
		"Anonymise group members’ names": "Anonymiser les noms des membres du groupe",
		"Shared with city names, like “Paris-1234”. Your own map keeps the real names.": "Partagé avec des noms de villes, comme « Paris-1234 ». Votre propre carte garde les vrais noms.",
		"Shared with the names in the chat.": "Partagé avec les noms de la discussion.",
		"Generate link": "Générer un lien",
		"Customise": "Personnaliser",
		"Data points on the map": "Points de données sur la carte",
		"Off: the map only shows the area.": "Désactivé : la carte ne montre que la zone.",
		"The text at the top of the report.": "Le texte au début du rapport.",
		"The charts, and the “When it happened” and “What people wrote” slides.": "Les graphiques et les diapositives « Quand cela s’est passé » et « Ce que les gens ont écrit ».",
		"Observer names": "Noms des observateurs",
		"In the report: the chart of points per observer and the name under each photo.": "Dans le rapport : le graphique des points par observateur et le nom sous chaque photo.",
		"Date under each photo": "Date sous chaque photo",
		"Message under each photo": "Message sous chaque photo",
		"Coordinates under each photo": "Coordonnées sous chaque photo",
		"Map of the area of the data points": "Carte de la zone des points de données",
		"Encrypting your map": "Chiffrement de votre carte",
		"Encrypting your map… {percent}%": "Chiffrement de votre carte… {percent} %",
		"Your link is ready.": "Votre lien est prêt.",
		"Copy the link": "Copier le lien",
		"Copied": "Copié",
		"Share map link": "Partager le lien de la carte",
		"You are offline. Connect to the internet to share the map as a link.": "Vous êtes hors ligne. Connectez-vous à Internet pour partager la carte par lien.",
		"The map could not be encrypted and uploaded. Check your connection and try again.": "La carte n’a pas pu être chiffrée et envoyée. Vérifiez votre connexion et réessayez.",
		"🗺️ Open this WhatsApp Map 👇": "🗺️ Ouvrez cette WhatsApp Map 👇",
		"🗺️ Open this {name} WhatsApp Map 👇": "🗺️ Ouvrez cette WhatsApp Map de {name} 👇",
		"🔒 End-to-end encrypted": "🔒 Chiffrée de bout en bout",
		"Only the people you share the map link with can view your map. Not even we can view your map.": "Seules les personnes avec qui vous partagez le lien de la carte peuvent voir votre carte. Même nous ne pouvons pas voir votre carte.",
		"🔒🔒 Need even more privacy?": "🔒🔒 Besoin d’encore plus de confidentialité ?",
		"Download your map, share it via WhatsApp, and ask others to import it to view it.": "Téléchargez votre carte, partagez-la via WhatsApp et demandez aux autres de l’importer pour la voir.",
		"Download ZIP": "Télécharger ZIP",
		"Download GeoJSON": "Télécharger GeoJSON",
		"Download CSV": "Télécharger CSV",
		"A ZIP file with the GeoJSON and the photos": "Un fichier ZIP avec le GeoJSON et les photos",
		"The map data, without the photos": "Les données de la carte, sans les photos",
		"One row per data point, for spreadsheets": "Une ligne par point de données, pour les tableurs",
		"ZIP file downloaded. Attach it to a WhatsApp chat or group.": "Fichier ZIP téléchargé. Joignez-le à une discussion ou à un groupe WhatsApp.",
		"{format} file downloaded.": "Fichier {format} téléchargé.",
		"Disclaimer": "Avertissement",
		"We have made every effort to develop an app that converts WhatsApp chats and photos into maps and reports with the highest possible accuracy. However, we cannot accept responsibility for any errors, omissions, or inconsistencies that may occur. Please always make your own judgement about the accuracy of the maps and reports and validate the information using other sources. While we take data privacy and security seriously, we cannot be held responsible for any misuse of data shared via the app. If you encounter any issues or have feedback, please reach out.": "Nous avons tout mis en œuvre pour développer une app qui convertit les discussions et les photos WhatsApp en cartes et en rapports avec la plus grande précision possible. Toutefois, nous ne pouvons accepter aucune responsabilité pour les erreurs, omissions ou incohérences éventuelles. Jugez toujours par vous-même de l’exactitude des cartes et des rapports et validez les informations à l’aide d’autres sources. Bien que nous prenions au sérieux la confidentialité et la sécurité des données, nous ne pouvons être tenus responsables d’une mauvaise utilisation des données partagées via l’app. Si vous rencontrez un problème ou avez des remarques, contactez-nous.",
		"🔒 This map is private": "🔒 Cette carte est privée",
		"We use Plausible, a privacy-friendly analytics service that sets no cookies, to count visits and how often each feature is used (for example, how many map links are generated). It never receives your maps, chats, photos, names or map links.":
			"Nous utilisons Plausible, un service de mesure d’audience respectueux de la vie privée et sans cookies, pour compter les visites et la fréquence d’utilisation de chaque fonction (par exemple, le nombre de liens de carte générés). Il ne reçoit jamais vos cartes, discussions, photos, noms ni liens de carte.",
		"This link is missing its key. Paste the full link, or the whole WhatsApp message it came in: only the key is used, and it never leaves this device.": "Il manque la clé de ce lien. Collez le lien complet ou tout le message WhatsApp dans lequel il est arrivé : seule la clé est utilisée, et elle ne quitte jamais cet appareil.",
		"Paste the link or the message here": "Collez ici le lien ou le message",
		"The message or the key": "Le message ou la clé",
		"Paste": "Coller",
		"Open map": "Ouvrir la carte",
		"Not now": "Pas maintenant",
		"Opening the map…": "Ouverture de la carte…",
		"There is no key in that text. Copy the full link or the whole WhatsApp message and paste it here.": "Il n’y a pas de clé dans ce texte. Copiez le lien complet ou tout le message WhatsApp et collez-le ici.",
		"That key does not open this map. Paste the full link you received.": "Cette clé n’ouvre pas cette carte. Collez le lien complet que vous avez reçu.",
		"This map is no longer available. Ask the sender to share it again.": "Cette carte n’est plus disponible. Demandez à l’expéditeur de la partager de nouveau.",
		"The map could not be loaded. Check your connection and try again.": "La carte n’a pas pu être chargée. Vérifiez votre connexion et réessayez.",
		"Paste was not allowed. Press and hold in the box, then tap Paste.": "Le collage n’a pas été autorisé. Appuyez longuement dans la zone, puis touchez Coller.",
		"Share report": "Partager le rapport",
		"Social media format": "Format réseaux sociaux",
		"Preparing the slides": "Préparation des diapositives",
		"Preparing the slides… {percent}%": "Préparation des diapositives… {percent} %",
		"Share on Instagram": "Partager sur Instagram",
		"Share on Facebook": "Partager sur Facebook",
		"Share on TikTok": "Partager sur TikTok",
		"Share on LinkedIn": "Partager sur LinkedIn",
		"PDF format": "Format PDF",
		"Share the PDF on WhatsApp": "Partager le PDF sur WhatsApp",
		"Download PDF": "Télécharger le PDF",
		"Preparing PDF…": "Préparation du PDF…",
		"The PDF tools could not be loaded. Check your internet connection and reload the page.": "Les outils PDF n’ont pas pu être chargés. Vérifiez votre connexion Internet et rechargez la page.",
		"Sorry, the PDF could not be created.": "Le PDF n’a pas pu être créé.",
		"The PDF is ready. Tap the WhatsApp button again to share it.": "Le PDF est prêt. Touchez de nouveau le bouton WhatsApp pour le partager.",
		"📄 {name}: WhatsApp Maps report (PDF attached)": "📄 {name} : rapport WhatsApp Maps (PDF joint)",
		"PDF downloaded. Attach it to your chat in WhatsApp.": "PDF téléchargé. Joignez-le à votre discussion WhatsApp.",
		"Building your report": "Création de votre rapport",
		"Building your report…": "Création de votre rapport…",
		"Building your report… {percent}%": "Création de votre rapport… {percent} %",
		"Sorry, the report could not be built.": "Le rapport n’a pas pu être créé.",
		"Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec": "janv. févr. mars avr. mai juin juil. août sept. oct. nov. déc.",
		"Mon Tue Wed Thu Fri Sat Sun": "lun. mar. mer. jeu. ven. sam. dim.",
		"Mondays Tuesdays Wednesdays Thursdays Fridays Saturdays Sundays": "lundi mardi mercredi jeudi vendredi samedi dimanche",
		"data point": "point de données",
		"data points": "points de données",
		"point": "point",
		"points": "points",
		"observer": "observateur",
		"observers": "observateurs",
		"photo": "photo",
		"photos": "photos",
		"active day": "jour actif",
		"active days": "jours actifs",
		"slide": "diapositive",
		"slides": "diapositives",
		"Unknown": "Inconnu",
		"This map has no data points yet.": "Cette carte n’a pas encore de points de données.",
		"“{name}” contains {points} shared by {observers}": "« {name} » réunit {points} de {observers}",
		" on {date}": " le {date}",
		" between {first} and {last}, on {days}": " entre le {first} et le {last}, sur {days}",
		"The most active observer was {name}, with {points} ({percent}% of the map).": "L’observateur le plus actif était {name}, avec {points} ({percent} % de la carte).",
		"The busiest day was {date} ({points}); contributions are most frequent on {weekday} and around {hour}:00.": "La journée la plus active a été le {date} ({points}) ; les contributions sont plus fréquentes le {weekday} et vers {hour} h.",
		"{photos} is attached to {points}": "{photos} est jointe à {points}",
		"{photos} are attached to {points}": "{photos} sont jointes à {points}",
		"{points} has a written observation": "{points} a une observation écrite",
		"{points} have a written observation": "{points} ont une observation écrite",
		"{attached}, and {written}.": "{attached}, et {written}.",
		"No photos are attached; {written}.": "Aucune photo n’est jointe ; {written}.",
		"The points span about {distance} from corner to corner of the mapped area.": "Les points s’étendent sur environ {distance} d’un coin à l’autre de la zone cartographiée.",
		"WhatsApp Maps report": "Rapport WhatsApp Maps",
		"Generated on {date}": "Généré le {date}",
		"Data point": "Point de données",
		"Data points": "Points de données",
		"Observer": "Observateur",
		"Observers": "Observateurs",
		"Photo": "Photo",
		"Photos": "Photos",
		"Active day": "Jour actif",
		"Active days": "Jours actifs",
		"Area span": "Étendue",
		"Points per active day": "Points par jour actif",
		"Period covered: {period}": "Période couverte : {period}",
		"Summary": "Résumé",
		"Map of all data points": "Carte de tous les points de données",
		"{points} · latitude {minLat} to {maxLat}, longitude {minLng} to {maxLng}": "{points} · latitude {minLat} à {maxLat}, longitude {minLng} à {maxLng}",
		" · Basemap © {source}OpenStreetMap contributors": " · Fond de carte © {source}contributeurs OpenStreetMap",
		" · Basemap unavailable": " · Fond de carte indisponible",
		"Statistics": "Statistiques",
		"Others ({n})": "Autres ({n})",
		"Points per observer": "Points par observateur",
		"Observer names are anonymised.": "Les noms des observateurs sont anonymisés.",
		"Points per day": "Points par jour",
		"Points per month": "Points par mois",
		"Points per year": "Points par an",
		"points per day": "points par jour",
		"points per month": "points par mois",
		"points per year": "points par an",
		"Points by hour of day": "Points par heure de la journée",
		"Points by day of week": "Points par jour de la semaine",
		"Most used words": "Mots les plus utilisés",
		"From the written observations.": "D’après les observations écrites.",
		"Most used emoji": "Emojis les plus utilisés",
		"The photos are not available — import the chat ZIP exported “with media” to include them.": "Les photos ne sont pas disponibles : importez le ZIP de la discussion exportée « avec les médias » pour les inclure.",
		"This map has no photos.": "Cette carte n’a pas de photos.",
		"Showing {shown} of {total} photos.": "{shown} photos affichées sur {total}.",
		"Photo from the chat": "Photo de la discussion",
		"Made with WhatsApp Maps.": "Fait avec WhatsApp Maps.",
		"WhatsApp Maps report  ·  Page {page} of {pages}": "Rapport WhatsApp Maps  ·  Page {page} sur {pages}",
		"A MAP MADE FROM A WHATSAPP CHAT": "UNE CARTE FAITE À PARTIR D’UNE DISCUSSION WHATSAPP",
		"In numbers": "En chiffres",
		"When it happened": "Quand cela s’est passé",
		"Busiest day": "Journée la plus active",
		"Most active": "Le plus d’activité",
		"{weekday}, around {hour}:00": "Le {weekday}, vers {hour} h",
		"What people wrote": "Ce que les gens ont écrit",
		"Private community maps": "Cartes communautaires privées",
		"Free and open-source. Your chat is processed in your browser.": "Gratuit et open source. Votre discussion est traitée dans votre navigateur.",
		"Slide {n}": "Diapositive {n}",
		"LinkedIn turns a PDF into a swipeable carousel. Download this PDF ({slides}), start a post, choose “Add a document” and upload it.": "LinkedIn transforme un PDF en carrousel à faire défiler. Téléchargez ce PDF ({slides}), commencez un post, choisissez « Ajouter un document » et importez-le.",
		"A carousel of {slides} (4:5). On a phone, tap Share and pick Instagram; or download the images and add them to a new post in this order.": "Un carrousel de {slides} (4:5). Sur un téléphone, touchez Partager et choisissez Instagram ; ou téléchargez les images et ajoutez-les à un nouveau post dans cet ordre.",
		"{count} square images for a Facebook post. Share them, or download them and add them to a new post in this order.": "{count} images carrées pour un post Facebook. Partagez-les, ou téléchargez-les et ajoutez-les à un nouveau post dans cet ordre.",
		"{slides} in vertical format (9:16) for a TikTok photo post: upload them in this order, then pick a sound. They also work as Instagram or WhatsApp stories.": "{slides} au format vertical (9:16) pour un post photo TikTok : importez-les dans cet ordre, puis choisissez un son. Elles conviennent aussi aux stories Instagram ou aux statuts WhatsApp.",
		"PDF downloaded. In LinkedIn, start a post and add it as a document.": "PDF téléchargé. Dans LinkedIn, commencez un post et ajoutez-le comme document.",
		"{count} images downloaded as a ZIP. Add them to a new {network} post in order.": "{count} images téléchargées dans un ZIP. Ajoutez-les dans l’ordre à un nouveau post {network}.",
		"Sorry, the slides could not be prepared. Please try again.": "Les diapositives n’ont pas pu être préparées. Réessayez.",
		"Language": "Langue",
		"WhatsApp™ is a trademark of Meta.": "WhatsApp™ est une marque de Meta.",
		"WhatsApp Maps is an independent project.": "WhatsApp Maps est un projet indépendant.",
		" · yellow: map pins": " · jaune : repères placés sur la carte",
	};

	// Portuguese (Brazilian wording): the same texts, in the same order as ES
	const PT = {
		"WhatsApp Maps – Private community maps": "WhatsApp Maps – Mapas comunitários privados",
		"📶 You're offline. Some features may be limited.": "📶 Você está offline. Alguns recursos podem ficar limitados.",
		"Online": "Online",
		"Offline": "Offline",
		"Drop your file here": "Solte seu arquivo aqui",
		"Your map is loading": "Seu mapa está carregando",
		"Switch to dark map": "Mudar para mapa escuro",
		"Switch to satellite view": "Mudar para vista de satélite",
		"Switch to street map": "Mudar para mapa de ruas",
		"WAMaps works best on Chrome or Edge browsers.": "O WAMaps funciona melhor nos navegadores Chrome ou Edge.",
		"Create": "Criar",
		"Create another WhatsApp Map": "Criar outro WhatsApp Map",
		"Share": "Compartilhar",
		"Report": "Relatório",
		"Map": "Mapa",
		"Close": "Fechar",
		"“WhatsApp Maps are private community maps made with WhatsApp”": "“Os WhatsApp Maps são mapas comunitários privados feitos com o WhatsApp”",
		"Install app": "Instalar app",
		"Import chat": "Importar conversa",
		"Open demo map": "Abrir mapa demo",
		"Open demo report": "Abrir relatório demo",
		"📲 To install the app, tap Share and then “Add to Home Screen”.": "📲 Para instalar o app, toque em Compartilhar e depois em “Adicionar à Tela de Início”.",
		"What is this?": "O que é isto?",
		"How do I export and import a WhatsApp chat?": "Como exporto e importo uma conversa do WhatsApp?",
		"Where are you exporting the chat?": "De onde você está exportando a conversa?",
		"📱 On mobile": "📱 No celular",
		"💻 On PC": "💻 No PC",
		"📲 Install this app first": "📲 Primeiro instale este app",
		"On mobile: open the WhatsApp group, tap the three dots, More, Export chat, With media, then send it to the WhatsApp Maps app.": "No celular: abra o grupo do WhatsApp, toque nos três pontos, Mais, Exportar conversa, Incluir mídia, e envie para o app WhatsApp Maps.",
		"On PC: open the WhatsApp group, tap the three dots, More, Export chat, With media, send the ZIP file to yourself, then on your computer tap Import chat and pick the ZIP.": "No PC: abra o grupo do WhatsApp, toque nos três pontos, Mais, Exportar conversa, Incluir mídia, envie o arquivo ZIP para você e, no computador, clique em Importar conversa e escolha o ZIP.",
		"How do people collect map data in WhatsApp?": "Como as pessoas coletam dados de mapa no WhatsApp?",
		"In the group chat, tap the clip, tap Location and send your current location (not live location), then take a photo.": "Na conversa do grupo, toque no clipe, toque em Localização e envie sua localização atual (não a localização em tempo real); depois tire uma foto.",
		"Only you can see the chats that you import here.": "Só você pode ver as conversas que importa aqui.",
		"Check the code": "Veja o código",
		"To learn how it works, read": "Para saber como funciona, leia",
		"To learn why WhatsApp Maps exists, read": "Para saber por que o WhatsApp Maps existe, leia",
		"and": "e",
		"Get in touch": "Fale conosco",
		"Support": "Suporte",
		"WhatsApp™ is a trademark of Meta. WhatsApp Maps is an independent project.": "WhatsApp™ é uma marca registrada da Meta. WhatsApp Maps é um projeto independente.",
		"Your name": "Seu nome",
		"Your email": "Seu e-mail",
		"Your organisation (optional)": "Sua organização (opcional)",
		"Your message": "Sua mensagem",
		"Back": "Voltar",
		"Send message": "Enviar mensagem",
		"Sending…": "Enviando…",
		"New contact from WhatsApp Maps": "Novo contato pelo WhatsApp Maps",
		"Thank you. We'll get back to you shortly.": "Obrigado. Responderemos em breve.",
		"Something went wrong. Please try again in a moment.": "Algo deu errado. Tente de novo em instantes.",
		"Please drop a valid file (.zip, .txt, .geojson, .json) or image files.": "Solte um arquivo válido (.zip, .txt, .geojson, .json) ou imagens.",
		"This file could not be opened as a ZIP. It may be incomplete or not a real ZIP file. Export the chat again from WhatsApp (\"With media\") and import the .zip file it creates.": "Não foi possível abrir este arquivo como ZIP. Ele pode estar incompleto ou não ser um ZIP de verdade. Exporte a conversa de novo no WhatsApp (“Incluir mídia”) e importe o arquivo .zip criado.",
		"This ZIP has no WhatsApp chat in it. Import the .zip file that WhatsApp creates when you export a chat.": "Este ZIP não contém nenhuma conversa do WhatsApp. Importe o arquivo .zip que o WhatsApp cria quando você exporta uma conversa.",
		"The chat in this ZIP could not be read.": "Não foi possível ler a conversa deste ZIP.",
		"Sorry, the demo chat could not be opened. Please try again later.": "Não foi possível abrir a demo. Tente de novo mais tarde.",
		"The shared file could not be read. Please use \"Import chat\" instead.": "Não foi possível ler o arquivo compartilhado. Use “Importar conversa”.",
		"No data to display or parsing error. ": "Não há dados para mostrar ou houve um erro de leitura. ",
		"Contact us": "Fale conosco",
		"Edit observation": "Editar observação",
		"Save": "Salvar",
		"Cancel": "Cancelar",
		"Date: {date}": "Data: {date}",
		"Observer: {name}": "Observador: {name}",
		"Coordinates:": "Coordenadas:",
		"Direction:": "Direção:",
		"not recorded": "não registrada",
		"Delete": "Excluir",
		"Delete this point": "Excluir este ponto",
		"Are you sure you want to delete this point?": "Tem certeza de que quer excluir este ponto?",
		"Feature image {n}": "Imagem {n} do ponto",
		"📍 Map pin": "📍 Alfinete no mapa",
		"The sender moved the pin on the map by hand: this is a chosen place, not their own location.": "Quem enviou moveu o alfinete no mapa à mão: é um lugar escolhido, não a sua própria localização.",
		"Share map": "Compartilhar mapa",
		"Anonymise group members’ names": "Anonimizar os nomes dos membros do grupo",
		"Shared with city names, like “Paris-1234”. Your own map keeps the real names.": "Compartilhado com nomes de cidades, como “Paris-1234”. Seu próprio mapa mantém os nomes reais.",
		"Shared with the names in the chat.": "Compartilhado com os nomes da conversa.",
		"Generate link": "Gerar link",
		"Customise": "Personalizar",
		"Data points on the map": "Pontos de dados no mapa",
		"Off: the map only shows the area.": "Desativado: o mapa mostra apenas a área.",
		"The text at the top of the report.": "O texto no início do relatório.",
		"The charts, and the “When it happened” and “What people wrote” slides.": "Os gráficos e os slides “Quando aconteceu” e “O que as pessoas escreveram”.",
		"Observer names": "Nomes dos observadores",
		"In the report: the chart of points per observer and the name under each photo.": "No relatório: o gráfico de pontos por observador e o nome sob cada foto.",
		"Date under each photo": "Data sob cada foto",
		"Message under each photo": "Mensagem sob cada foto",
		"Coordinates under each photo": "Coordenadas sob cada foto",
		"Map of the area of the data points": "Mapa da área dos pontos de dados",
		"Encrypting your map": "Criptografando seu mapa",
		"Encrypting your map… {percent}%": "Criptografando seu mapa… {percent}%",
		"Your link is ready.": "Seu link está pronto.",
		"Copy the link": "Copiar o link",
		"Copied": "Copiado",
		"Share map link": "Compartilhar link do mapa",
		"You are offline. Connect to the internet to share the map as a link.": "Você está offline. Conecte-se à internet para compartilhar o mapa como link.",
		"The map could not be encrypted and uploaded. Check your connection and try again.": "Não foi possível criptografar e enviar o mapa. Verifique sua conexão e tente de novo.",
		"🗺️ Open this WhatsApp Map 👇": "🗺️ Abra este WhatsApp Map 👇",
		"🗺️ Open this {name} WhatsApp Map 👇": "🗺️ Abra este WhatsApp Map de {name} 👇",
		"🔒 End-to-end encrypted": "🔒 Criptografia de ponta a ponta",
		"Only the people you share the map link with can view your map. Not even we can view your map.": "Só as pessoas com quem você compartilhar o link do mapa podem ver seu mapa. Nem mesmo nós podemos ver seu mapa.",
		"🔒🔒 Need even more privacy?": "🔒🔒 Precisa de ainda mais privacidade?",
		"Download your map, share it via WhatsApp, and ask others to import it to view it.": "Baixe seu mapa, compartilhe pelo WhatsApp e peça aos outros que o importem para vê-lo.",
		"Download ZIP": "Baixar ZIP",
		"Download GeoJSON": "Baixar GeoJSON",
		"Download CSV": "Baixar CSV",
		"A ZIP file with the GeoJSON and the photos": "Um arquivo ZIP com o GeoJSON e as fotos",
		"The map data, without the photos": "Os dados do mapa, sem as fotos",
		"One row per data point, for spreadsheets": "Uma linha por ponto de dados, para planilhas",
		"ZIP file downloaded. Attach it to a WhatsApp chat or group.": "Arquivo ZIP baixado. Anexe-o a uma conversa ou grupo do WhatsApp.",
		"{format} file downloaded.": "Arquivo {format} baixado.",
		"Disclaimer": "Aviso legal",
		"We have made every effort to develop an app that converts WhatsApp chats and photos into maps and reports with the highest possible accuracy. However, we cannot accept responsibility for any errors, omissions, or inconsistencies that may occur. Please always make your own judgement about the accuracy of the maps and reports and validate the information using other sources. While we take data privacy and security seriously, we cannot be held responsible for any misuse of data shared via the app. If you encounter any issues or have feedback, please reach out.": "Fizemos todos os esforços para desenvolver um app que converte conversas e fotos do WhatsApp em mapas e relatórios com a maior precisão possível. No entanto, não podemos aceitar responsabilidade por erros, omissões ou inconsistências que possam ocorrer. Avalie sempre por conta própria a precisão dos mapas e relatórios e valide as informações com outras fontes. Embora levemos a sério a privacidade e a segurança dos dados, não podemos ser responsabilizados pelo uso indevido de dados compartilhados pelo app. Se encontrar algum problema ou tiver sugestões, fale conosco.",
		"🔒 This map is private": "🔒 Este mapa é privado",
		"We use Plausible, a privacy-friendly analytics service that sets no cookies, to count visits and how often each feature is used (for example, how many map links are generated). It never receives your maps, chats, photos, names or map links.":
			"Usamos o Plausible, um serviço de análise que respeita a privacidade e não usa cookies, para contar as visitas e quantas vezes cada recurso é usado (por exemplo, quantos links de mapa são gerados). Ele nunca recebe seus mapas, conversas, fotos, nomes ou links de mapa.",
		"This link is missing its key. Paste the full link, or the whole WhatsApp message it came in: only the key is used, and it never leaves this device.": "Este link está sem a chave. Cole o link completo ou toda a mensagem do WhatsApp em que ele chegou: só a chave é usada, e ela nunca sai deste dispositivo.",
		"Paste the link or the message here": "Cole aqui o link ou a mensagem",
		"The message or the key": "A mensagem ou a chave",
		"Paste": "Colar",
		"Open map": "Abrir mapa",
		"Not now": "Agora não",
		"Opening the map…": "Abrindo o mapa…",
		"There is no key in that text. Copy the full link or the whole WhatsApp message and paste it here.": "Não há nenhuma chave nesse texto. Copie o link completo ou toda a mensagem do WhatsApp e cole aqui.",
		"That key does not open this map. Paste the full link you received.": "Essa chave não abre este mapa. Cole o link completo que você recebeu.",
		"This map is no longer available. Ask the sender to share it again.": "Este mapa não está mais disponível. Peça a quem enviou que compartilhe de novo.",
		"The map could not be loaded. Check your connection and try again.": "Não foi possível carregar o mapa. Verifique sua conexão e tente de novo.",
		"Paste was not allowed. Press and hold in the box, then tap Paste.": "Não foi permitido colar. Toque e segure na caixa e depois toque em Colar.",
		"Share report": "Compartilhar relatório",
		"Social media format": "Formato para redes sociais",
		"Preparing the slides": "Preparando os slides",
		"Preparing the slides… {percent}%": "Preparando os slides… {percent}%",
		"Share on Instagram": "Compartilhar no Instagram",
		"Share on Facebook": "Compartilhar no Facebook",
		"Share on TikTok": "Compartilhar no TikTok",
		"Share on LinkedIn": "Compartilhar no LinkedIn",
		"PDF format": "Formato PDF",
		"Share the PDF on WhatsApp": "Compartilhar o PDF no WhatsApp",
		"Download PDF": "Baixar PDF",
		"Preparing PDF…": "Preparando PDF…",
		"The PDF tools could not be loaded. Check your internet connection and reload the page.": "Não foi possível carregar as ferramentas de PDF. Verifique sua conexão com a internet e recarregue a página.",
		"Sorry, the PDF could not be created.": "Não foi possível criar o PDF.",
		"The PDF is ready. Tap the WhatsApp button again to share it.": "O PDF está pronto. Toque de novo no botão do WhatsApp para compartilhar.",
		"📄 {name}: WhatsApp Maps report (PDF attached)": "📄 {name}: relatório do WhatsApp Maps (PDF anexo)",
		"PDF downloaded. Attach it to your chat in WhatsApp.": "PDF baixado. Anexe-o à sua conversa no WhatsApp.",
		"Building your report": "Criando seu relatório",
		"Building your report…": "Criando seu relatório…",
		"Building your report… {percent}%": "Criando seu relatório… {percent}%",
		"Sorry, the report could not be built.": "Não foi possível criar o relatório.",
		"Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec": "jan fev mar abr mai jun jul ago set out nov dez",
		"Mon Tue Wed Thu Fri Sat Sun": "seg ter qua qui sex sáb dom",
		"Mondays Tuesdays Wednesdays Thursdays Fridays Saturdays Sundays": "às\u00a0segundas às\u00a0terças às\u00a0quartas às\u00a0quintas às\u00a0sextas aos\u00a0sábados aos\u00a0domingos",
		"data point": "ponto de dados",
		"data points": "pontos de dados",
		"point": "ponto",
		"points": "pontos",
		"observer": "observador",
		"observers": "observadores",
		"photo": "foto",
		"photos": "fotos",
		"active day": "dia ativo",
		"active days": "dias ativos",
		"slide": "slide",
		"slides": "slides",
		"Unknown": "Desconhecido",
		"This map has no data points yet.": "Este mapa ainda não tem pontos de dados.",
		"“{name}” contains {points} shared by {observers}": "“{name}” reúne {points} de {observers}",
		" on {date}": " em {date}",
		" between {first} and {last}, on {days}": " entre {first} e {last}, em {days}",
		"The most active observer was {name}, with {points} ({percent}% of the map).": "O observador mais ativo foi {name}, com {points} ({percent}% do mapa).",
		"The busiest day was {date} ({points}); contributions are most frequent on {weekday} and around {hour}:00.": "O dia mais movimentado foi {date} ({points}); as contribuições são mais frequentes {weekday} e por volta das {hour}:00.",
		"{photos} is attached to {points}": "{photos} está anexada a {points}",
		"{photos} are attached to {points}": "{photos} estão anexadas a {points}",
		"{points} has a written observation": "{points} tem uma observação escrita",
		"{points} have a written observation": "{points} têm uma observação escrita",
		"{attached}, and {written}.": "{attached}, e {written}.",
		"No photos are attached; {written}.": "Não há fotos anexadas; {written}.",
		"The points span about {distance} from corner to corner of the mapped area.": "Os pontos se estendem por cerca de {distance} de um canto ao outro da área mapeada.",
		"WhatsApp Maps report": "Relatório do WhatsApp Maps",
		"Generated on {date}": "Gerado em {date}",
		"Data point": "Ponto de dados",
		"Data points": "Pontos de dados",
		"Observer": "Observador",
		"Observers": "Observadores",
		"Photo": "Foto",
		"Photos": "Fotos",
		"Active day": "Dia ativo",
		"Active days": "Dias ativos",
		"Area span": "Extensão",
		"Points per active day": "Pontos por dia ativo",
		"Period covered: {period}": "Período coberto: {period}",
		"Summary": "Resumo",
		"Map of all data points": "Mapa de todos os pontos de dados",
		"{points} · latitude {minLat} to {maxLat}, longitude {minLng} to {maxLng}": "{points} · latitude {minLat} a {maxLat}, longitude {minLng} a {maxLng}",
		" · Basemap © {source}OpenStreetMap contributors": " · Mapa base © {source}colaboradores do OpenStreetMap",
		" · Basemap unavailable": " · Mapa base indisponível",
		"Statistics": "Estatísticas",
		"Others ({n})": "Outros ({n})",
		"Points per observer": "Pontos por observador",
		"Observer names are anonymised.": "Os nomes dos observadores estão anonimizados.",
		"Points per day": "Pontos por dia",
		"Points per month": "Pontos por mês",
		"Points per year": "Pontos por ano",
		"points per day": "pontos por dia",
		"points per month": "pontos por mês",
		"points per year": "pontos por ano",
		"Points by hour of day": "Pontos por hora do dia",
		"Points by day of week": "Pontos por dia da semana",
		"Most used words": "Palavras mais usadas",
		"From the written observations.": "Das observações escritas.",
		"Most used emoji": "Emojis mais usados",
		"The photos are not available — import the chat ZIP exported “with media” to include them.": "As fotos não estão disponíveis: importe o ZIP da conversa exportada “com mídia” para incluí-las.",
		"This map has no photos.": "Este mapa não tem fotos.",
		"Showing {shown} of {total} photos.": "Mostrando {shown} de {total} fotos.",
		"Photo from the chat": "Foto da conversa",
		"Made with WhatsApp Maps.": "Feito com WhatsApp Maps.",
		"WhatsApp Maps report  ·  Page {page} of {pages}": "Relatório do WhatsApp Maps  ·  Página {page} de {pages}",
		"A MAP MADE FROM A WHATSAPP CHAT": "UM MAPA FEITO A PARTIR DE UMA CONVERSA DO WHATSAPP",
		"In numbers": "Em números",
		"When it happened": "Quando aconteceu",
		"Busiest day": "Dia mais movimentado",
		"Most active": "Mais atividade",
		"{weekday}, around {hour}:00": "{weekday}, por volta das {hour}:00",
		"What people wrote": "O que as pessoas escreveram",
		"Private community maps": "Mapas comunitários privados",
		"Free and open-source. Your chat is processed in your browser.": "Gratuito e de código aberto. Sua conversa é processada no seu navegador.",
		"Slide {n}": "Slide {n}",
		"LinkedIn turns a PDF into a swipeable carousel. Download this PDF ({slides}), start a post, choose “Add a document” and upload it.": "O LinkedIn transforma um PDF em um carrossel deslizável. Baixe este PDF ({slides}), comece uma publicação, escolha “Adicionar um documento” e envie-o.",
		"A carousel of {slides} (4:5). On a phone, tap Share and pick Instagram; or download the images and add them to a new post in this order.": "Um carrossel de {slides} (4:5). No celular, toque em Compartilhar e escolha o Instagram; ou baixe as imagens e adicione-as a uma nova publicação nesta ordem.",
		"{count} square images for a Facebook post. Share them, or download them and add them to a new post in this order.": "{count} imagens quadradas para uma publicação no Facebook. Compartilhe-as, ou baixe-as e adicione-as a uma nova publicação nesta ordem.",
		"{slides} in vertical format (9:16) for a TikTok photo post: upload them in this order, then pick a sound. They also work as Instagram or WhatsApp stories.": "{slides} em formato vertical (9:16) para uma publicação de fotos no TikTok: envie-os nesta ordem e escolha um som. Também servem como stories do Instagram ou status do WhatsApp.",
		"PDF downloaded. In LinkedIn, start a post and add it as a document.": "PDF baixado. No LinkedIn, comece uma publicação e adicione-o como documento.",
		"{count} images downloaded as a ZIP. Add them to a new {network} post in order.": "{count} imagens baixadas em um ZIP. Adicione-as em ordem a uma nova publicação no {network}.",
		"Sorry, the slides could not be prepared. Please try again.": "Não foi possível preparar os slides. Tente de novo.",
		"Language": "Idioma",
		"WhatsApp™ is a trademark of Meta.": "WhatsApp™ é uma marca registrada da Meta.",
		"WhatsApp Maps is an independent project.": "WhatsApp Maps é um projeto independente.",
		" · yellow: map pins": " · amarelo: alfinetes no mapa",
	};

	const LISTS = { en: null, es: ES, fr: FR, pt: PT };
	const NAMES = { en: "English", es: "Español", fr: "Français", pt: "Português" }; // in the language menu

	// The language chosen here before; otherwise the first of the device's
	// languages that the app has; otherwise English
	function detect() {
		try {
			const saved = localStorage.getItem(STORE);
			if (saved && saved in LISTS) return saved;
		} catch (err) {}
		const wanted = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ""];
		for (const tag of wanted) {
			const code = String(tag).toLowerCase().split("-")[0];
			if (code in LISTS) return code;
		}
		return "en";
	}
	let lang = detect();
	const missing = new Set(); // texts asked for that the current list does not have

	function t(text, values) {
		const list = LISTS[lang];
		let out = text;
		if (list) {
			if (Object.prototype.hasOwnProperty.call(list, text)) out = list[text];
			else missing.add(text);
		}
		if (values) out = out.replace(/\{(\w+)\}/g, (whole, name) => (Object.prototype.hasOwnProperty.call(values, name) ? values[name] : whole));
		return out;
	}
	// digits: how many decimals to show (none given: as the number is)
	const num = (n, digits) => n.toLocaleString(lang, digits === undefined ? undefined : { minimumFractionDigits: digits, maximumFractionDigits: digits });
	const count = (n, word) => `${num(n)} ${t(n === 1 ? word : word + "s")}`;
	// Translates the page: every element marked in index.html
	function apply() {
		document.documentElement.lang = lang;
		document.title = t("WhatsApp Maps – Private community maps");
		document.querySelectorAll("[data-i18n]").forEach((node) => {
			if (node._i18nText === undefined) node._i18nText = node.textContent.replace(/\s+/g, " ").trim();
			node.textContent = t(node._i18nText);
		});
		document.querySelectorAll("[data-i18n-attr]").forEach((node) => {
			if (!node._i18nAttrs) node._i18nAttrs = node.dataset.i18nAttr.split(/\s+/).map((name) => [name, node.getAttribute(name)]);
			for (const [name, text] of node._i18nAttrs) node.setAttribute(name, t(text));
		});
		// pictures with text in them: "images/name.gif" in English, "images/name-es.gif" in Spanish
		document.querySelectorAll("[data-i18n-src]").forEach((node) => {
			const src = node.dataset.i18nSrc.replace(/(\.\w+)(\?.*)?$/, (whole, ext, query) => `${lang === "en" ? "" : "-" + lang}${ext}${query || ""}`);
			if (node.getAttribute("src") !== src) node.setAttribute("src", src);
		});
		if (button) {
			button.title = t("Language");
			button.setAttribute("aria-label", t("Language"));
		}
		if (menu) menu.querySelectorAll("button").forEach((item) => item.setAttribute("aria-checked", String(item.dataset.lang === lang)));
	}

	function set(code) {
		if (!(code in LISTS) || code === lang) return;
		lang = code;
		try {
			localStorage.setItem(STORE, code);
		} catch (err) {}
		apply();
		document.dispatchEvent(new CustomEvent("wamaps-language"));
	}

	// The globe button on the map (this file is loaded at the end of the page:
	// its elements exist) opens a menu with the languages, under the button
	const button = document.getElementById("lang-toggle");
	let menu = null;
	if (button) {
		menu = document.createElement("div");
		menu.id = "lang-menu";
		menu.className = "lang-menu";
		menu.setAttribute("role", "menu");
		menu.hidden = true;
		for (const code of Object.keys(LISTS)) {
			const item = document.createElement("button");
			item.type = "button";
			item.dataset.lang = code;
			item.lang = code;
			item.setAttribute("role", "menuitemradio");
			item.textContent = NAMES[code];
			menu.appendChild(item);
		}
		button.after(menu);
		button.setAttribute("aria-haspopup", "menu");
		const show = (open) => {
			menu.hidden = !open;
			button.setAttribute("aria-expanded", String(open));
		};
		show(false);
		button.addEventListener("click", () => show(menu.hidden));
		menu.addEventListener("click", (e) => {
			const item = e.target.closest("[data-lang]");
			if (!item) return;
			show(false);
			set(item.dataset.lang);
		});
		document.addEventListener("click", (e) => {
			if (!menu.hidden && !menu.contains(e.target) && !button.contains(e.target)) show(false);
		});
		document.addEventListener("keydown", (e) => {
			if (e.key === "Escape") show(false);
		});
	}
	apply();

	return { t, num, count, set, apply, missing, get lang() { return lang; } };
})();
const t = I18N.t;
