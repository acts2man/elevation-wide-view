-- Spanish titles and descriptions for the 32 sessions of "Revelation & the End Times".
-- Only fills blanks: anything already written in the admin studio is kept, so this is safe to run again.
-- Bible quotations follow the Reina-Valera 1960 wording the site already uses.
update public.session_media s set
  title_es = coalesce(nullif(s.title_es, ''), v.title),
  description_es = coalesce(nullif(s.description_es, ''), v.description),
  updated_at = now()
from (values
  (0, $es$LECCIÓN 1 — El método Elevation$es$, $es$Apocalipsis no confunde a la gente porque sea poco claro. La confunde porque lo lee desde el lugar equivocado.

La mayoría de los estudios bíblicos te dejan en el capítulo 1, versículo 1, y avanzan paso a paso; cuando llegas a los sellos, ya perdiste el hilo. Esta lección hace lo contrario. Antes de abrir Apocalipsis, subimos a un punto desde el que se ve todo el panorama profético: la historia que hay detrás, la línea de tiempo que lo recorre y la forma del libro como una sola unidad.

Eso es el método Elevation: una visión amplia de la Escritura, libro por libro, que te da el contexto que casi todos los estudios pasan por alto. Cuando ves la estructura, los detalles dejan de parecer acertijos.

También presentamos las cuatro interpretaciones principales del fin de los tiempos (preterista, historicista, idealista y futurista) y explicamos por qué la lectura futurista y pretribulacional es la que se sostiene en toda la Escritura y no solo en pasajes aislados.

Si alguna vez empezaste Apocalipsis y lo dejaste, comienza por aquí.

En esta lección:

Por qué el punto de vista determina si la profecía tiene sentido
Qué es el método Elevation y en qué se diferencia del estudio versículo por versículo
Las cuatro interpretaciones principales del fin de los tiempos, explicadas con sencillez
Por qué la posición pretribulacional concuerda con toda la Escritura
Cómo Daniel y Apocalipsis funcionan como una sola profecía conectada

Próxima lección: el sueño de Nabucodonosor en Daniel 2, la profecía que nombró a cada imperio mundial antes de que existiera.$es$),
  (1, $es$LECCIÓN 2 — El sueño de Nabucodonosor$es$, $es$Un rey pagano tuvo un sueño que no podía explicar, y ese sueño presentó en orden los siguientes 2600 años de la historia mundial.

Daniel 2 es la columna vertebral de la profecía bíblica. Nabucodonosor vio una estatua colosal: cabeza de oro, pecho y brazos de plata, vientre y muslos de bronce, piernas de hierro y pies de hierro mezclado con barro. Dios le dio a Daniel tanto el sueño como su significado. Cada parte de esa estatua es un imperio mundial, y cada uno llegó exactamente como fue descrito.

En esta lección recorremos la estatua de la cabeza a los pies: Babilonia como la cabeza de oro, el Imperio medo-persa como el pecho de plata, Grecia como el bronce, Roma como las piernas de hierro, y los pies de hierro mezclado con barro como una confederación final de diez naciones que todavía no ha aparecido en el escenario mundial.

También abordamos la pregunta que está debajo de todo esto: qué es realmente la profecía bíblica y por qué 2 Pedro nos dice que nunca fue traída por voluntad humana. Esa es la diferencia entre predicción y revelación.

Todo el libro de Apocalipsis está construido sobre esta línea de tiempo. Si entiendes Daniel 2, la secuencia de Apocalipsis deja de parecer arbitraria.

En esta lección:

Qué es la profecía bíblica y qué no es
El sueño de Nabucodonosor y la interpretación de Daniel
Cabeza de oro: Babilonia
Pecho de plata: el Imperio medo-persa
Bronce: Grecia
Piernas de hierro: Roma
Pies de hierro y barro: la futura confederación de diez naciones
La piedra cortada, no con mano, y el reino que pone fin a todos los reinos

Texto bíblico: Daniel 2, 2 Pedro 1:19-21

Próxima lección: Daniel 7 y 9, las cuatro bestias y la profecía de las setenta semanas, que pone un reloj al fin de esta era.$es$),
  (2, $es$LECCIÓN 3 — Las cuatro bestias$es$, $es$Daniel vio los mismos imperios dos veces. La primera vez, Dios le mostró su poder. La segunda vez, le mostró cómo serían sus gobernantes.

En Daniel 7, cuatro bestias suben de un mar agitado: un león con alas de águila, un oso levantado de un costado, un leopardo con cuatro cabezas y una cuarta bestia tan terrible que Daniel no tuvo animal con el cual compararla. Son los mismos reinos de la estatua de Daniel 2, pero vistos desde la perspectiva de Dios y no desde la del hombre. Donde Nabucodonosor vio metal reluciente, Daniel vio depredadores.

Luego pasamos a Daniel 9 y las setenta semanas, una de las profecías más precisas de toda la Escritura. Recorremos las sesenta y nueve semanas ya cumplidas, el intervalo en que vivimos ahora y la semana setenta que aún está por delante: un pacto de siete años, roto a la mitad por el mismo gobernante que lo hace.

Esas setenta semanas marcan los límites. Todos los acontecimientos descritos en Apocalipsis suceden dentro de ellas. Cuando ves dónde empieza y dónde se detiene el reloj, la línea de tiempo de la tribulación deja de ser un caos y se puede leer.

En esta lección:

Las cuatro bestias de Daniel 7 y los reinos que representan
Por qué Dios mostró los mismos imperios dos veces, de dos formas distintas
El cuerno pequeño y lo que se le dijo a Daniel acerca de él
Explicación de la profecía de las setenta semanas de Daniel 9
Las sesenta y nueve semanas que se cumplieron con precisión
El intervalo entre la semana sesenta y nueve y la semana setenta
El pacto de siete años y la traición a la mitad

Texto bíblico: Daniel 7, Daniel 9:24-27

Próxima lección: Antíoco IV Epífanes, el tirano histórico cuyos crímenes fueron un ensayo del Anticristo, y cómo funciona la profecía de cumplimiento múltiple.$es$),
  (3, $es$LECCIÓN 4 — Antíoco IV Epífanes$es$, $es$No toda profecía tiene un solo cumplimiento. Algunas suceden dos veces: una en la historia, como ensayo, y otra al final, de verdad.

Esta lección presenta uno de los principios más útiles de todo el estudio profético y luego lo muestra en acción en un hombre del que la mayoría de los cristianos nunca ha oído hablar.

Antíoco IV Epífanes gobernó el Imperio seléucida en el siglo II a. C. Proscribió el culto judío, prohibió la circuncisión y el día de reposo, impuso a Israel las prácticas helenísticas bajo pena de muerte y finalmente profanó el templo mismo al sacrificar un cerdo sobre su altar y levantar una imagen en el lugar santo. Daniel lo describió siglos antes de que naciera.

Pero la descripción de Daniel no termina con Antíoco. Va más allá de él, hacia un gobernante futuro que hace lo mismo a escala mundial. Antíoco es el avance. El Anticristo es la película.

También estudiamos el patrón mismo con otros dos ejemplos, el regreso de Elías y el derramamiento del Espíritu Santo, y explicamos lo que suele llamarse «montañas en la profecía». Desde lejos, dos cordilleras separadas por cientos de kilómetros parecen una sola. La profecía funciona igual: un cumplimiento cercano y uno lejano pueden aparecer en la misma frase, y aprender a ver el valle que hay entre ellos abre una enorme parte de la Escritura.

En esta lección:

Qué es la profecía de cumplimiento múltiple y por qué importa
«Montañas en la profecía»: cumplimientos cercanos y lejanos en un mismo pasaje
Quién fue Antíoco IV Epífanes
La profanación del templo y la abominación desoladora
Cómo Antíoco anticipa al Anticristo que vendrá
El regreso de Elías como un cumplimiento en dos etapas
El derramamiento del Espíritu en Pentecostés y lo que aún falta

Próxima lección: Hechos 2, las llaves del reino y el día en que nació la Iglesia.$es$),
  (4, $es$LECCIÓN 5 — Las llaves del reino$es$, $es$El día de Pentecostés, 120 creyentes fueron llenos del Espíritu Santo. Al final de ese mismo día se les habían unido 3000 más, y la Iglesia existía.

Jesús le dijo a Pedro que le daría las llaves del reino de los cielos. En Hechos 2, Pedro las usa. Esta lección recorre lo que ocurrió ese día y, lo que es más importante, lo que Pedro pidió realmente a quienes preguntaron cómo entrar.

Cuando la multitud se compungió de corazón y preguntó qué debía hacer, Pedro no le dio una respuesta vaga. Le dio un patrón, el mismo que ha seguido cada creyente desde entonces: creer, arrepentirse, bautizarse, recibir el Espíritu Santo y continuar en obediencia.

Recorremos con cuidado cada uno de esos cinco pasos, vemos lo que el texto dice y lo que no dice sobre cada uno, y tratamos las preguntas que este pasaje plantea a quien quiere entender qué implica realmente entrar en el reino.

Esta lección marca también un punto de inflexión en la serie. Todo lo anterior era profecía que miraba hacia adelante. Aquí comienza la Iglesia, y con ella la era en que vivimos ahora: el intervalo entre la semana sesenta y nueve y la semana setenta de Daniel.

La puerta que Pedro abrió nunca se ha cerrado.

En esta lección:

El día de Pentecostés y la llenura de los 120
Qué son las llaves del reino y quién las tiene
El sermón de Pedro y la respuesta de la multitud
El patrón de cinco pasos: creer, arrepentirse, bautizarse, recibir el Espíritu, obedecer
3000 añadidos en un solo día
Cómo encaja la era de la Iglesia en la línea de tiempo profética

Texto bíblico: Hechos 2:1-41, Mateo 16:19$es$),
  (5, $es$LECCIÓN 6 — El patrón del evangelio$es$, $es$Hay un patrón de cinco partes que recorre cada historia de salvación en la Escritura, y una vez que lo ves ya no puedes dejar de verlo.

Vida vieja. Muerte. Sepultura. Resurrección. Vida nueva.

La generación de Noé vivía de una manera, el diluvio dio muerte al mundo antiguo, las aguas lo sepultaron, el arca se elevó y Noé salió a una tierra nueva. Israel vivía en esclavitud, el mar Rojo se cerró sobre el ejército de Faraón, el pueblo descendió a las aguas, subió al otro lado y entró en una vida nueva como nación. El sistema de sacrificios hacía lo mismo en miniatura, una y otra vez, año tras año. La iglesia del primer siglo lo hacía en el bautismo.

Todos tienen la misma forma. Y Romanos 6 nos dice por qué: esa forma es el evangelio mismo, y es lo que le sucede a cada creyente.

Esta lección sigue el patrón en cada ejemplo y muestra cómo toda la Escritura ha estado contando una sola historia, en distintos escenarios, todo el tiempo.

En esta lección:

El patrón de cinco partes: vida vieja, muerte, sepultura, resurrección, vida nueva
El diluvio de Noé como imagen de la salvación
El éxodo de Israel y el cruce del mar Rojo
Lo que ensayaba el sistema judío de sacrificios
El bautismo en la iglesia del primer siglo
Romanos 6 y lo que el patrón significa para ti

Texto bíblico: Romanos 6:1-4, Génesis 6-9, Éxodo 14

Próxima lección: quién escribió realmente el libro de Apocalipsis, y el rumor que siguió a Juan por el resto de su vida.$es$),
  (6, $es$LECCIÓN 7 — Quién escribió Apocalipsis$es$, $es$Jesús dijo algo acerca de Juan que los demás discípulos malinterpretaron, y el malentendido se extendió tanto que hubo que corregirlo por escrito.

Esta lección presenta los argumentos a favor del apóstol Juan como autor de Apocalipsis. Seguimos al «discípulo a quien amaba Jesús» desde la última cena en adelante y tratamos con cuidado las enigmáticas palabras de Jesús en Juan 21, sobre que Juan quedara hasta que Él viniera: lo que Jesús dijo en realidad, lo que los discípulos oyeron y por qué la distinción importa para leer el libro que Juan llegó a escribir.

Luego pasamos a lo que Juan vio: a Jesús de pie en medio de su iglesia. No lejos de ella. En medio de ella, dirigiéndola por medio de sus líderes.

Eso nos lleva a Efesios 4 y a un principio en el que vale la pena detenerse: la salud del liderazgo de una iglesia determina la salud de todo el cuerpo. Cada condición que Jesús señala en las próximas dos lecciones se remonta a ese principio.

En esta lección:

Quién era «el discípulo a quien amaba Jesús»
Los argumentos a favor de Juan como autor de Apocalipsis
Lo que Jesús dijo realmente en Juan 21:20-23, y lo que se repitió
Por qué fue necesario corregir el rumor
Jesús de pie en medio de los candeleros
Efesios 4 y cómo el liderazgo da forma al cuerpo de la iglesia

Texto bíblico: Juan 21:20-23, Efesios 4:11-16

Próxima lección: Jesús se dirige a las tres primeras de las siete iglesias, comenzando por la que hacía todo bien y aun así fue corregida.$es$),
  (7, $es$LECCIÓN 8 — Las siete iglesias, parte 1$es$, $es$Éfeso hacía casi todo lo que se espera de una iglesia. Trabajaban duro. Perseveraban. Se negaban a tolerar la falsa enseñanza y ponían a prueba a quienes decían tener autoridad apostólica. Jesús elogia cada una de esas cosas.

Luego les dice que han dejado su primer amor y que, si no se arrepienten, quitará su candelero.

Ese es el patrón de estas cartas, y es lo que las hace tan incómodas de leer. Jesús nombra la condición con precisión y luego da lo que esa iglesia en particular necesita: corrección, advertencia o promesa. Nada genérico.

Esta lección abarca las tres primeras de las siete: Éfeso, que perdió su primer amor; Esmirna, la iglesia perseguida que no recibe corrección alguna; y Pérgamo, que se mantuvo firme en una ciudad hostil, pero toleró concesiones dentro de sus propios muros.

Eran siete congregaciones reales en el Asia Menor del primer siglo. También son siete condiciones que aparecen en cualquier iglesia, en cualquier época, incluida la nuestra.

En esta lección:

Por qué Jesús se dirige a iglesias y no a individuos
Éfeso: trabajo duro, sana doctrina y un primer amor perdido
Qué significa en realidad «quitaré tu candelero»
Esmirna: la iglesia perseguida a la que Jesús no corrige
Pérgamo: mantenerse firme mientras se toleran concesiones
La estructura que Jesús usa en cada carta

Texto bíblico: Apocalipsis 2:1-17

Próxima lección: las cuatro iglesias restantes, incluida la que Jesús llama muerta y la que dice que vomitará de su boca.$es$),
  (8, $es$LECCIÓN 9 — Las siete iglesias, parte 2$es$, $es$Sardis tenía fama. Todos la conocían como una iglesia viva. Jesús les dice que están muertos.

Laodicea era rica, autosuficiente y estaba convencida de que no necesitaba nada. Jesús les dice que son desventurados, pobres, ciegos y desnudos y que, por ser tibios, los vomitará de su boca.

Son las palabras más duras de las siete cartas, y esta lección estudia las cuatro iglesias restantes: Tiatira, que toleró una enseñanza que llevaba a la gente al pecado; Sardis, viva solo de nombre; Filadelfia, la iglesia de poca fuerza en la que Jesús no halla falta; y Laodicea, la tibia.

Pero la sección no termina en condenación. Termina con una de las imágenes más íntimas de toda la Escritura: Jesús de pie ante la puerta, llamando, esperando que lo inviten a entrar. No la fuerza. No la derriba. Llama, y está dispuesto a esperar, porque lo que quiere es comunión y no mero cumplimiento.

Esa invitación va dirigida a la peor iglesia de las siete.

En esta lección:

Tiatira y la falsa enseñanza tolerada
Sardis: fama de estar viva y la realidad que había debajo
Filadelfia: poca fuerza, una puerta abierta, ninguna corrección
Laodicea y lo que «tibio» describía en realidad
Por qué la riqueza impidió a Laodicea ver su propia condición
Jesús a la puerta: la invitación que cierra las cartas

Texto bíblico: Apocalipsis 2:18-3:22

Próxima lección: el arrebatamiento, la era de la Iglesia y por qué Jesús regresa dos veces y no una.$es$),
  (9, $es$LECCIÓN 10 — El arrebatamiento, parte 1$es$, $es$El regreso de Cristo no es un solo acontecimiento. Son dos, separados por siete años, y no se parecen en nada.

El primero es el arrebatamiento. Jesús se encuentra con la Iglesia en el aire, y los creyentes son llevados al cielo mientras dura la tribulación. Él no toca la tierra.

El segundo es el regreso físico. Vuelve con la Iglesia, sus pies tocan el monte de los Olivos y rescata a Israel al final del peor período de la historia humana.

Mezclar estos dos acontecimientos es la causa de confusión más común en el estudio del fin de los tiempos, y esta lección los separa con claridad.

También examinamos la era de la Iglesia en la que vivimos, el intervalo entre la semana sesenta y nueve y la semana setenta de Daniel, y lo que Jesús pide realmente a sus seguidores mientras esperamos. Lucas 9:23-27 no es un pasaje cómodo. Negarte a ti mismo, tomar tu cruz cada día y perder tu vida para salvarla es la actitud que Él describe, y es lo contrario de esperar pasivamente.

Luego vemos cómo responde el mundo cuando ese momento finalmente llega, a través de Isaías 13.

En esta lección:

Los dos regresos de Cristo y lo que los separa
Por qué el arrebatamiento y la segunda venida son acontecimientos distintos
Dónde se ubica la era de la Iglesia en la línea de tiempo de Daniel
Lucas 9:23-27 y la actitud que Jesús espera mientras aguardamos
Cómo reacciona el mundo, según Isaías 13
Por qué «el día y la hora nadie sabe» sigue vigente

Texto bíblico: Lucas 9:23-27, Isaías 13:6-16

Próxima lección: qué le sucede realmente a tu cuerpo en un abrir y cerrar de ojos, y el salón del trono que se le mostró a Juan.$es$),
  (10, $es$LECCIÓN 11 — El arrebatamiento, parte 2$es$, $es$«No todos dormiremos; pero todos seremos transformados, en un momento, en un abrir y cerrar de ojos».

Pablo describe algo que tarda menos que un pensamiento. Lo mortal se vuelve inmortal. Lo corruptible se vuelve incorruptible. El cuerpo que tienes ahora se convierte en un cuerpo apto para un lugar en el que hoy no puede entrar, porque la carne y la sangre no pueden heredar el reino de Dios.

Esta lección estudia con cuidado 1 Corintios 15:50-53 y lo que la Escritura nos dice realmente sobre el cuerpo de resurrección: qué cambia, qué continúa y qué se nos dice que esperemos.

Luego entramos en Apocalipsis 4 y en el salón del trono que se le mostró a Juan. Un mar de vidrio semejante al cristal. Cuatro seres vivientes, cada uno diferente, que no cesan. Veinticuatro ancianos que toman las coronas que recibieron y las echan delante del que está sentado en el trono.

Vale la pena detenerse en ese último detalle. Reciben coronas, y lo primero que hacen con ellas es entregarlas.

En esta lección:

Qué significa «la carne y la sangre no pueden heredar el reino»
De lo corruptible a lo incorruptible: qué cambia realmente
El abrir y cerrar de ojos, y cuán rápido es
Los que han muerto y los que aún viven
Apocalipsis 4 y el salón del trono
El mar de vidrio, los cuatro seres vivientes, los veinticuatro ancianos
Por qué los ancianos echan sus coronas

Texto bíblico: 1 Corintios 15:50-53, Apocalipsis 4

Próxima lección: el tribunal de Cristo, y por qué no tiene nada que ver con tu pecado.$es$),
  (11, $es$LECCIÓN 12 — El tribunal de Cristo$es$, $es$Todo creyente comparecerá ante el tribunal de Cristo. La mayoría de los cristianos lleva por dentro cierto temor al respecto, y casi todo ese temor viene de no entender qué es lo que se evalúa.

Tu pecado se resolvió en la cruz. No está sobre la mesa en este juicio. Lo que se prueba es lo que edificaste sobre el fundamento: tus obras y el motivo que había detrás de ellas.

Pablo usa materiales de construcción: oro, plata, piedras preciosas, madera, heno, hojarasca. A todo se le aplica fuego. Lo genuino permanece. Lo que no lo es, se quema. Y la frase solemne al final del pasaje es que un hombre puede ver arder todo lo que edificó y aun así ser salvo, «aunque así como por fuego».

Esta lección estudia 1 Corintios 3:11-15 y aborda la pregunta de fondo: por qué el motivo importa tanto como la obra. Dos personas pueden hacer visiblemente lo mismo, y solo una de ellas está edificando con oro.

En esta lección:

Qué es el tribunal de Cristo y quiénes comparecen allí
Por qué no es el pecado lo que se evalúa
El fundamento que ya está puesto
Oro, plata y piedras preciosas frente a madera, heno y hojarasca
Qué prueba el fuego y qué permanece
Por qué el motivo determina el material
«Será salvo, aunque así como por fuego»

Texto bíblico: 1 Corintios 3:11-15$es$),
  (12, $es$LECCIÓN 13 — Los primeros seis sellos$es$, $es$La gran tribulación no comienza en Apocalipsis. Comienza en los profetas, cientos de años antes, y cuando Juan la pone por escrito, Dios ya llevaba mucho tiempo advirtiendo sobre ese día.

Jeremías lo llamó tiempo de angustia para Jacob, un día tan grande que no hay otro semejante a él. Isaías describió manos que se debilitan, corazones que desfallecen, rostros como llamas. Ninguno de los dos había leído Apocalipsis. Estaban describiendo el mismo período.

Esta lección recorre los primeros seis juicios de los sellos y fundamenta cada uno en la profecía del Antiguo Testamento que lo vio venir. Ese fundamento importa más de lo que parece, porque responde a la objeción que se oye constantemente sobre Apocalipsis: que es un libro extraño y aislado, lleno de imágenes que nadie puede verificar. No lo es. Es la convergencia de advertencias que Dios venía dando durante siglos.

También vemos por qué este período se llama específicamente la angustia de Jacob, y lo que eso te dice sobre quién ocupa el centro.

En esta lección:

Por qué la tribulación nunca fue una idea nueva de Apocalipsis
Jeremías 30:7 y el tiempo de angustia para Jacob
Isaías 13 y el día de Jehová
Los primeros seis sellos, abiertos en orden
Por qué este período se centra en Israel
Lo que los sellos establecen para todo lo que sigue

Texto bíblico: Jeremías 30:7, Isaías 13:6-16, Apocalipsis 6

Próxima lección: el séptimo sello, la profecía de Joel y la promesa que espera al otro lado de todo esto.$es$),
  (13, $es$LECCIÓN 14 — El séptimo sello y la profecía de Joel$es$, $es$Joel describió un día de tinieblas y de oscuridad, día de nube y de sombra, y dijo claramente que nunca ha habido nada semejante ni lo habrá jamás.

Parte de la profecía de Joel se cumplió en Pentecostés. Pedro se pone de pie en Hechos 2 y lo dice directamente: esto es lo dicho por el profeta Joel. Pero Pedro se detiene antes del final. Cita el derramamiento y la parte de los hijos e hijas que profetizan, y el resto de las palabras de Joel sigue pendiente.

Esta lección abre el séptimo sello y estudia lo que vio Joel, incluida la parte que todavía no ha sucedido.

Y luego hacemos lo mismo que hace el texto: saltamos hacia adelante. Más allá del juicio, más allá de los siete años, hasta la nueva Jerusalén, donde ya no hay dolor, ni hambre, ni separación de Dios. Nunca más.

Ambas cosas son verdad y ambas están en el libro. La advertencia es real, y también lo es la promesa que está al otro lado.

En esta lección:

El séptimo sello y el silencio que sigue
El día de tinieblas y de oscuridad de Joel
Lo que Pedro citó en Pentecostés y dónde se detuvo
La parte de la profecía de Joel que aún no se ha cumplido
La nueva Jerusalén y lo que desaparece de ella para siempre
Por qué el mismo libro contiene lo peor y lo mejor

Texto bíblico: Joel 2:1-2, Joel 2:30-31, Hechos 2, Apocalipsis 8:1

Próxima lección: media hora de silencio en el cielo, y luego las primeras cuatro trompetas.$es$),
  (14, $es$LECCIÓN 15 — Las primeras cuatro trompetas$es$, $es$El cielo guarda silencio por cerca de media hora.

Es fácil pasar por alto ese detalle, y no deberíamos. Apocalipsis es un libro ruidoso: truenos, voces, seres que claman día y noche sin descanso. Y entonces todo se detiene. Nadie habla. Durante media hora.

Luego se les dan siete trompetas a siete ángeles.

Esta lección abarca los primeros cuatro juicios de las trompetas y trata algo más difícil que los juicios mismos. Aquí ocurre un cambio que altera la manera de leer todo lo que sigue.

Hasta este punto, el juicio en la Escritura ha funcionado en gran medida como corrección. Dios disciplina para que la gente vuelva. Pero al llegar a las trompetas, ese propósito ha terminado. Estos juicios ya no corrigen. Son justicia por lo que se hizo.

La era de la gracia ha terminado. Esa frase incomoda, y esta lección permanece en la incomodidad en lugar de suavizarla, porque entenderla es lo que da sentido al resto de Apocalipsis.

En esta lección:

El silencio en el cielo y por qué está ahí
Siete ángeles y siete trompetas
Los primeros cuatro juicios de las trompetas, en orden
La diferencia entre el juicio que corrige y la justicia
Qué significa que la era de la gracia haya terminado
El mundo que se tambalea como un ebrio

Texto bíblico: Apocalipsis 8:1-13

Próxima lección: los tres ayes y la quinta trompeta, que abre el pozo del abismo.$es$),
  (15, $es$LECCIÓN 16 — Los tres ayes$es$, $es$Un águila vuela por en medio del cielo clamando ¡ay, ay, ay de los que moran en la tierra! Tres ayes, por las tres trompetas que quedan.

La quinta abre el pozo del abismo. Una estrella cae del cielo con la llave, el pozo se abre, sube humo como de un gran horno, y de él sale algo que atormenta a los hombres durante cinco meses. Los hombres buscan la muerte y no la hallan.

Esta lección abarca por completo la quinta y la sexta trompeta. Pero el detalle que debería detenernos no es el tormento.

Es lo que la Escritura registra después.

Después de todo aquello, los demás hombres, los que no murieron con estas plagas, ni aun así se arrepintieron. Ni de sus homicidios, ni de sus hechicerías, ni de sus hurtos. Soportaron el peor juicio de la historia humana y no cambiaron.

Eso plantea la pregunta de la que realmente trata esta lección: si aquello no produjo arrepentimiento, ¿qué nos hace pensar que un lecho de muerte lo hará? La idea de que puedes dejar a Dios para el último minuto da por sentada una versión de ti mismo que, según la Escritura, no existe.

En esta lección:

La advertencia del águila y los tres ayes
La quinta trompeta y la apertura del pozo del abismo
Lo que sale del humo y los cinco meses
Buscar la muerte y no hallarla
La sexta trompeta
Por qué aun así se negaron a arrepentirse y qué significa eso para nosotros

Texto bíblico: Apocalipsis 8:13, Apocalipsis 9

Próxima lección: la mitad de la tribulación y un mensaje que a Juan se le prohibió escribir.$es$),
  (16, $es$LECCIÓN 17 — El ángel fuerte$es$, $es$Juan lo está escribiendo todo. Ese es el encargo: escribe en un libro lo que ves. Ha registrado sellos, trompetas, jinetes, plagas y la muerte de una parte asombrosa de la tierra sin que nadie le diga que se detenga.

Entonces siete truenos emiten sus voces, y Juan hace exactamente lo que ha venido haciendo. Se dispone a escribir.

Y una voz del cielo le dice que lo selle. Que no lo escriba.

Esta lección se ubica en la mitad de los siete años, con la segunda mitad aún por delante, y presenta al ángel fuerte de Apocalipsis 10: envuelto en una nube, con el arco iris sobre su cabeza, su rostro como el sol, un pie sobre el mar y otro sobre la tierra, y un librito abierto en la mano.

Lo que hayan dicho los siete truenos fue tan severo que Dios decidió que no quedara registrado, en un libro que registra la muerte de la tercera parte de la humanidad.

También anticipamos lo que viene: los dos testigos, el ascenso del Anticristo a su pleno poder y los siete juicios de las copas que todavía faltan.

En esta lección:

En qué punto estamos de la línea de tiempo de siete años
El ángel fuerte de Apocalipsis 10
El librito abierto en su mano
Los siete truenos y por qué se le dijo a Juan que los sellara
Qué significa que Dios haya retenido algo aquí
Un anticipo de los dos testigos y las copas

Texto bíblico: Apocalipsis 10

Próxima lección: la mujer, el dragón y un sueño que José tuvo de joven y que lo explica todo.$es$),
  (17, $es$LECCIÓN 18 — La gran señal y la huida de Israel$es$, $es$Una mujer vestida del sol, con la luna debajo de sus pies y una corona de doce estrellas sobre su cabeza.

Durante mucho tiempo se ha discutido quién es esa mujer. Pero identificarla no es realmente difícil ni requiere especulación externa, porque las mismas imágenes ya aparecen en Génesis, en un sueño que un adolescente tuvo acerca de su propia familia.

José sueña que el sol, la luna y once estrellas se inclinan ante él. Su padre lo entiende de inmediato: ¿Acaso vendremos yo y tu madre y tus hermanos a postrarnos en tierra ante ti? El sol, la luna y las estrellas nunca fueron un misterio. Jacob los interpretó al instante.

Esta lección usa ese sueño para abrir Apocalipsis 12: la gran señal, el dragón listo para devorar al niño y el rescate de Dios tanto del niño como de la mujer.

También abarcamos el tercer ay, el llamado de Dios al arrepentimiento de Israel por medio de los dos testigos, y el contraste de Malaquías entre el día ardiente como un horno para los soberbios y el Sol de justicia que nace trayendo salvación en sus alas para los que temen el nombre de Dios.

En esta lección:

El tercer ay
Los dos testigos y el llamado al arrepentimiento
La gran señal de Apocalipsis 12
El sueño de José en Génesis 37 y lo que identifica
El dragón que espera para devorar al niño
El rescate de Dios y otra vista del arrebatamiento
El horno de Malaquías y el Sol de justicia

Texto bíblico: Malaquías 4:1-3, Joel 2:17, Génesis 37:9-10, Apocalipsis 12

Próxima lección: la visión completa desde la perspectiva del cielo, y por qué a los mártires se les llama bienaventurados.$es$),
  (18, $es$LECCIÓN 19 — La visión completa$es$, $es$Aquí detenemos el recorrido cronológico por la tribulación y tomamos distancia, porque Apocalipsis 12 no es secuencial. Es todo a la vez, visto desde el cielo.

Un gran dragón escarlata, siete cabezas, diez cuernos, siete diademas. Y su cola arrastra la tercera parte de las estrellas del cielo y las arroja sobre la tierra.

Esta lección estudia la visión completa, desde la fundación de la Iglesia, pasando por la tribulación, hasta la victoria final de Cristo sobre el Anticristo, como un solo arco y no como una secuencia de acontecimientos. Verla así responde preguntas que la lectura cronológica deja abiertas, porque parte de lo que describe Apocalipsis 12 ya sucedió.

También tratamos sobre los que mueren en este período por rechazar la marca de la bestia, y una frase que suena extraña hasta que entiendes lo que dice: Bienaventurados de aquí en adelante los muertos que mueren en el Señor.

Bienaventurados. No trágicos. Esta lección explica por qué la Escritura usa esa palabra.

En esta lección:

Por qué Apocalipsis 12 rompe la secuencia cronológica
El gran dragón escarlata y la tercera parte de las estrellas
El arco completo, desde la fundación de la Iglesia hasta la caída del Anticristo
Lo que ya ha sucedido en esta visión
Los mártires que rechazan la marca
Por qué a los muertos que mueren en el Señor se les llama bienaventurados

Texto bíblico: Apocalipsis 12:1-4, Apocalipsis 14:13

Próxima lección: el Anticristo, su ascenso, su cronología y el engaño que hay detrás de todo.$es$),
  (19, $es$LECCIÓN 20 — El Anticristo, parte 1$es$, $es$Durante generaciones, todos los gobiernos han intentado negociar una paz duradera en Medio Oriente, y todos han fracasado. Es el problema diplomático más difícil de la tierra.

El Anticristo lo resuelve.

Ese es el detalle que debería inquietarte, y esta lección explica por qué. No lo logra porque quiera la paz. Lo logra porque un pacto con Israel es el mecanismo que le consigue lo que en verdad quiere, y el mundo verá el resultado como el mayor logro diplomático de la historia.

Daniel lo describe con una precisión poco común. Un rey altivo de rostro y entendido en enigmas. Su poder se fortalecerá, mas no con fuerza propia. Llega en paz y toma el reino con halagos: con intrigas, ganándose a la gente, no con una invasión.

Esta lección sigue su ascenso en Daniel 8 y Daniel 11 y muestra el patrón: llega como la solución y luego se vuelve contra el mismo pueblo al que parecía ayudar.

En esta lección:

El pacto de siete años con Israel
Por qué resolver Medio Oriente es la señal y no el logro
Daniel 8 y el rey altivo de rostro
Un poder grande, pero no propio
Tomar un reino con halagos
Daniel 11 y el giro contra Israel

Texto bíblico: Daniel 8, Daniel 11

Próxima lección: la imagen de oro, el horno y el momento en que se declara Dios.$es$),
  (20, $es$LECCIÓN 21 — El Anticristo, parte 2$es$, $es$Casi todos conocen la historia. Nabucodonosor construye una imagen de oro de sesenta codos de altura, reúne a todos los funcionarios de la provincia y da una sola instrucción: cuando suene la música, póstrense y adórenla. El que no lo haga irá al horno.

Tres hombres se niegan. Ahí suele terminar la enseñanza, como una historia sobre el valor.

Pero observa su estructura. Un gobernante mundial. Una imagen. Una orden de adorar. Pena de muerte por negarse. Y un pequeño grupo que no se inclina.

No es solo una historia sobre tres hombres en Babilonia. Es el plano de la decisión que viene.

Esta lección conecta Daniel 3 con Daniel 7 y 8, donde el cuerno pequeño habla palabras contra el Altísimo y se engrandece contra el príncipe de los ejércitos, y finalmente con el momento en que el Anticristo se sienta en el templo de Dios y se declara Dios.

El horno fue un ensayo. La función completa todavía está por delante.

En esta lección:

La imagen de oro y la orden de adorarla
Los tres que se negaron y lo que les costó
Por qué es un anticipo estructural y no solo una historia
Daniel 7 y las grandes palabras del cuerno pequeño
Daniel 8 y el engrandecerse contra el príncipe de los ejércitos
Sentarse en el templo y declararse Dios

Texto bíblico: Daniel 3, Daniel 7, Daniel 8

Próxima lección: la arrogancia del Anticristo y el único instante que acaba con él.$es$),
  (21, $es$LECCIÓN 22 — El Anticristo, parte 3$es$, $es$Daniel 11 nos da un retrato, y es el retrato de un narcisista.

Se ensoberbecerá, y se engrandecerá sobre todo dios; y contra el Dios de los dioses hablará maravillas. Lo hace durante tres años y medio, sometiendo religiones, concentrando la adoración, yendo cada vez más lejos, mientras Dios espera.

Vale la pena detenerse en esa espera. Hay un período en que la arrogancia del Anticristo no encuentra ningún freno, y desde la tierra parece que nadie lo va a detener.

Entonces comete su último error. Lanza sus ejércitos contra Jesucristo mismo.

Y esto es lo que no sucede. No hay batalla. No hay combate. No hay un conflicto prolongado. Apocalipsis 19 lo describe en unas pocas palabras, y el arma es lo que sale de su boca.

Sin balas. Sin bombas. Palabras. Y se acabó.

Esta lección sigue esa arrogancia desde Daniel 7 y 8, pasando por Daniel 11, hasta ese momento final, y luego hasta el lago de fuego.

En esta lección:

Daniel 11 y el retrato de la exaltación total de sí mismo
Hablar maravillas contra el Dios de los dioses
Los tres años y medio y por qué Dios espera
El sometimiento de las religiones del mundo
La reunión para hacer guerra contra el Cordero
Cómo termina realmente y con qué rapidez
El lago de fuego

Texto bíblico: Daniel 7, Daniel 8, Daniel 11, Zacarías 14:12, Apocalipsis 19:19-21

Próxima lección: los 144 000 en el monte de Sion y la asombrosa magnitud del juicio que sigue.$es$),
  (22, $es$LECCIÓN 23 — El séquito del Cordero$es$, $es$Hay un cántico que se canta delante del trono, delante de los cuatro seres vivientes y de los ancianos, y la Escritura dice algo notable acerca de él: nadie podía aprender el cántico sino aquellos ciento cuarenta y cuatro mil.

No dice que nadie quería. Dice que nadie podía.

Esta lección examina quiénes son, de pie con el Cordero sobre el monte de Sion, con el nombre de su Padre escrito en la frente, y qué los hace los únicos capaces de recibir ese cántico en particular.

Y entonces el capítulo da un giro brusco.

Unos versículos después es pisado el lagar de la ira de Dios, y la sangre llega hasta los frenos de los caballos por mil seiscientos estadios. Son unas 184 millas, casi 300 kilómetros.

Estudiamos lo que esa medida implica sobre la magnitud de lo que sucede, sin sensacionalismo. El número está en el texto por una razón, y la razón es que debemos comprender la magnitud y no pasarla por alto.

Dos imágenes en un solo capítulo: paz absoluta en el monte y juicio que llena un valle. Ambas pertenecen al mismo Dios.

En esta lección:

El Cordero de pie sobre el monte de Sion
Quiénes son los 144 000 y qué los distingue
El cántico nuevo y por qué solo ellos pueden aprenderlo
El giro hacia el lagar de la ira de Dios
Mil seiscientos estadios y lo que significa esa distancia
Sostener las dos imágenes juntas$es$),
  (23, $es$LECCIÓN 24 — Las siete plagas postreras$es$, $es$Siete ángeles que tenían las siete plagas postreras; porque en ellas se consumaba la ira de Dios.

Postreras. Esa palabra tiene peso. Después de esto ya no queda ira por derramar. Este es el final.

Esta lección vuelve a la línea de tiempo cronológica y abarca los primeros cinco juicios de las copas, que caen sobre el reino de la bestia. Pero junto a ellos Juan ve algo más, y es la razón por la que esta lección no es solo sombría.

Ve a los que habían alcanzado la victoria sobre la bestia y su imagen, y su marca y el número de su nombre, en pie sobre un mar de vidrio mezclado con fuego. Perdieron la vida. Y la Escritura dice que alcanzaron la victoria.

Esa es la paradoja en la que vale la pena detenerse. Según toda medida terrenal, perdieron. La Escritura dice que ganaron.

También tratamos con honestidad la parte más difícil de esta sección: Dios dio a la humanidad una oportunidad tras otra, incluso muy avanzada la tribulación misma, y el juicio cae sobre quienes las rechazaron todas.

En esta lección:
- Por qué se llaman las plagas postreras
- Las primeras cinco copas, en orden
- Los mártires en pie sobre el mar de vidrio
- La victoria sobre la bestia, su imagen, su marca y su número
- Cómo alguien puede perder la vida y ser llamado vencedor
- Las oportunidades que se dieron y se rechazaron$es$),
  (24, $es$LECCIÓN 25 — Las últimas copas, Armagedón y Babilonia$es$, $es$El sexto ángel derrama su copa sobre el gran río Éufrates, y el agua se seca.

Parece un detalle menor hasta que entiendes la geografía. El Éufrates ha funcionado como una barrera militar natural que protege la región por el oriente durante toda la historia registrada. Los ejércitos han tenido que rodearlo o cruzarlo. Cuando desaparece, no queda nada entre los reyes del oriente e Israel.

Entonces tres espíritus inmundos a manera de ranas van a los reyes de la tierra para reunirlos a la batalla de aquel gran día del Dios Todopoderoso, en un lugar llamado Armagedón.

Esta lección abarca esos preparativos y luego pasa a Apocalipsis 17 y la mujer: Babilonia la grande. Vestida de púrpura y escarlata, adornada de oro, de piedras preciosas y de perlas, con un cáliz de oro en la mano y ebria de la sangre de los santos.

Riqueza construida sobre algo ilegítimo, y un sistema religioso que se ha alimentado del pueblo de Dios. Esta lección estudia lo que identifican esas imágenes y por qué la riqueza y la sangre aparecen en la misma descripción.

En esta lección:
- La sexta copa y el Éufrates que se seca
- Por qué ese río importaba militarmente
- Los tres espíritus inmundos y la reunión de los reyes
- Armagedón: dónde y qué es
- Babilonia la grande y la mujer sobre la bestia
- La púrpura, la escarlata, el oro y el cáliz
- Ebria de la sangre de los santos$es$),
  (25, $es$LECCIÓN 26 — La mujer y la bestia$es$, $es$La bestia que has visto, era, y no es; y está para subir del abismo.

Era. No es. Está para subir. Esa secuencia describe algo que parece morir y parece volver, y la respuesta del mundo queda registrada con claridad: se asombran al ver a la bestia.

Esta lección explica ese misterio: la mujer sentada sobre una bestia escarlata con siete cabezas y diez cuernos, qué representan las cabezas y por qué una resurrección falsa es precisamente el instrumento adecuado para engañar a un mundo que espera ver una.

Luego, los diez cuernos. La Escritura dice que son diez reyes que aún no han recibido reino, pero que por una hora recibirán autoridad como reyes juntamente con la bestia. Una hora. Le entregan su poder y su autoridad, y juntos pelean contra el Cordero.

Y el mismo versículo que describe la guerra anuncia su resultado antes de que empiece. El Cordero los vencerá, porque Él es Señor de señores y Rey de reyes.

Entran en una guerra que ya está decidida.

En esta lección:

Era, no es y será: la secuencia de la bestia
Por qué una resurrección falsa funciona como engaño
La mujer sentada sobre la bestia escarlata
Las siete cabezas y lo que representan
Los diez reyes y la hora única
Pelear contra el Cordero, y por qué ya está decidido$es$),
  (26, $es$LECCIÓN 27 — La cena de las bodas del Cordero$es$, $es$Todo en esta parte de Apocalipsis avanza hacia una batalla. Los ejércitos se reúnen. Las copas han sido derramadas. El mundo converge en un valle.

Y justo antes, la Escritura se detiene para una boda.

Gocémonos y alegrémonos y démosle gloria; porque han llegado las bodas del Cordero, y su esposa se ha preparado. Y a ella se le ha concedido que se vista de lino fino, limpio y resplandeciente. El versículo se explica a sí mismo: el lino fino es las acciones justas de los santos.

La Iglesia no es rescatada de la batalla y dejada a un lado. Primero se casa.

Esta lección abarca esa celebración y lo que representa el lino fino, y luego pasa al otro lado del mismo momento: el valle de la decisión de Joel, donde Dios reúne a las naciones para juicio. Echad la hoz, porque la mies está ya madura. El lagar está lleno, rebosan las cubas.

Dos reuniones que ocurren al mismo tiempo. Una es una boda. La otra es una cosecha. Todos están en una o en la otra.

En esta lección:

Por qué la boda viene antes que la batalla
La cena de las bodas del Cordero
La esposa que se ha preparado
El lino fino y lo que el texto dice que representa
El valle de la decisión de Joel
La mies está madura, el lagar está lleno
Dos reuniones, un mismo momento$es$),
  (27, $es$LECCIÓN 28 — La segunda venida$es$, $es$Hay un detalle en Apocalipsis 19 que te dice todo sobre cómo termina esto.

Un ángel de pie en el sol clama a gran voz a todas las aves que vuelan en medio del cielo: Venid, y congregaos a la gran cena de Dios.

La invitación sale antes de la batalla. El resultado no está en duda, no está en disputa y no depende de lo que suceda después. Ya está decidido, y los preparativos para lo que sigue se hacen por adelantado.

Esta lección abarca la segunda venida de Jesucristo, el regreso real y físico, distinto del arrebatamiento que vimos antes, y la destrucción de los ejércitos de Gog.

También estudiamos algo que confunde a muchos lectores: la Escritura describe a Dios derrotando a Gog dos veces. Una aquí, y otra mil años después, al final del reino milenial. Entender que son dos acontecimientos distintos, separados por mil años, resuelve una aparente contradicción que hace tropezar a muchos en Ezequiel.

En esta lección:

El ángel de pie en el sol
La gran cena de Dios, anunciada por adelantado
Por qué importa el momento de la invitación
La segunda venida como acontecimiento distinto del arrebatamiento
La destrucción de los ejércitos de Gog
Por qué Gog aparece dos veces, con mil años de diferencia$es$),
  (28, $es$LECCIÓN 29 — El surgimiento del reino milenial$es$, $es$A Daniel se le dan dos números al final mismo de su libro, y la diferencia entre ellos es uno de los detalles más ignorados de la profecía.

Desde el tiempo que sea quitado el continuo sacrificio hasta la abominación desoladora, habrá mil doscientos noventa días. Y luego: Bienaventurado el que espere, y llegue a mil trescientos treinta y cinco días.

1290. Luego 1335. Una diferencia de 45 días, situada después de un período que por lo demás podemos explicar. Y si se tiene en cuenta la cifra anterior de 1260 días, se abre una ventana de 75 días que la Escritura no llena directamente.

Algo sucede ahí.

Esta lección estudia con cuidado las posibilidades, con el tribunal de Cristo y el establecimiento del reinado de Jesús como las más probables, y señala claramente dónde se detiene el texto y dónde comienza la inferencia.

Comenzamos con la visión de Daniel del Anciano de días, su vestido blanco como la nieve, el pelo como lana limpia, su trono llama de fuego, sus ruedas fuego ardiente, millones de millones delante de Él, y del Hijo del Hombre, a quien se le da un dominio eterno que nunca pasará.

En esta lección:

La visión de Daniel del Anciano de días
El trono de llama de fuego y el río de fuego
El Hijo del Hombre y el dominio eterno
Los 1290 días y los 1335 días
De dónde sale el intervalo de 75 días
Lo que más probablemente sucede en él y dónde se detiene el texto$es$),
  (29, $es$LECCIÓN 30 — Israel restaurado y una última rebelión$es$, $es$Ahora volveré la cautividad de Jacob, y tendré misericordia de toda la casa de Israel.

Dios hizo esa promesa por medio de Ezequiel a un pueblo en el exilio, y esta lección trata de cómo la cumple. El reino milenial es la restauración: Israel en su tierra, Cristo reinando, mil años de paz bajo un Rey perfecto.

Y eso prepara el detalle más solemne de todo el libro.

Después de esos mil años, Satanás es suelto de su prisión y sale a engañar a las naciones. Y la gente lo sigue. Su número es como la arena del mar.

Piensa bien en lo que eso significa. Son personas que han vivido toda su vida bajo el reinado visible y físico de Jesucristo. Sin gobiernos corruptos. Sin guerra. Sin engaño que actúe libremente. Y cuando se les da a elegir, una multitud inmensa escoge la rebelión de todos modos.

Esta lección trata de lo que eso revela sobre el corazón humano y de por qué demuestra que el entorno nunca fue el problema.

Son destruidos, de forma final y completa.

En esta lección:

La promesa de Dios de restaurar a Israel y su fidelidad a su palabra
El reino milenial y el reinado de Cristo
Satanás suelto después de mil años
Gog y Magog se levantan de nuevo
Por qué se rebelan quienes vivieron bajo el gobierno de Cristo
Lo que eso demuestra sobre el corazón humano
La destrucción final$es$),
  (30, $es$LECCIÓN 31 — El juicio del gran trono blanco$es$, $es$Toda persona que ha vivido y que aún no ha sido juzgada se pone de pie.

El mar entrega los muertos que hay en él. La muerte y el Hades entregan los muertos que hay en ellos. Y son juzgados, cada uno según sus obras. Y el que no se halló inscrito en el libro de la vida fue lanzado al lago de fuego.

Esta lección recorre esa resurrección final y el gran trono blanco, y los fundamenta en un lugar que quizá te sorprenda: Job, uno de los libros más antiguos de la Escritura, donde un hombre en medio de una pérdida inimaginable dice: Yo sé que mi Redentor vive, y después de deshecha esta mi piel, en mi carne he de ver a Dios.

Job no tenía casi nada de lo que tenemos nosotros. Ni Apocalipsis. Ni los Evangelios. Y entendió que estaría delante de Dios en un cuerpo.

Luego llegamos a aquello hacia lo que ha avanzado toda esta serie. Dios da un libre albedrío real. Decisiones reales con consecuencias reales. Él no anulará tu decisión ni la tomará por ti.

No hay una tercera opción, y no hay manera de evitar la pregunta.

En esta lección:

La resurrección final de todos los muertos restantes
El gran trono blanco
Los libros y el libro de la vida
La esperanza de Job en un Redentor que vive
Lo que Job entendió sin el Nuevo Testamento
El libre albedrío y por qué Dios no elegirá por ti
Por qué no hay término medio$es$),
  (31, $es$LECCIÓN 32 — Un futuro de bendición o de maldición$es$, $es$Esta es la última lección de la serie, y termina donde debe: en una decisión y en la identidad de quien hace la oferta.

En Apocalipsis 21, Dios declara: Yo soy el Alfa y la Omega, el principio y el fin.

En Apocalipsis 22, Jesús dice: Yo soy el Alfa y la Omega, el principio y el fin, el primero y el último.

Lee esas dos declaraciones una junto a la otra y la conclusión no es complicada. No puede haber dos principios. No puede haber dos finales. O uno de los dos se equivoca, o son el mismo.

Esta es una de las declaraciones más claras de la deidad de Jesucristo en toda la Escritura, y está en las últimas páginas del libro que hemos estudiado durante toda esta serie.

También vamos a Isaías 65 y 66, donde Dios pone una cosa junto a la otra: lo que espera a quienes lo rechazan y lo que espera a quienes responden. Nuevos cielos y nueva tierra. De lo primero no habrá memoria, ni más vendrá al pensamiento.

La oferta está genuinamente abierta a todos. Solo hay que aceptarla.

En esta lección:

Isaías 65 y 66: la maldición y la bendición, una junto a la otra
Nuevos cielos y nueva tierra
La declaración de Dios en Apocalipsis 21
La declaración de Jesús en Apocalipsis 22
Por qué solo puede haber un principio y un fin
Lo que esto establece sobre quién es Jesús
La oferta y la decisión$es$)
) as v(lesson_index, title, description)
where s.course_id = 'revelation' and s.lesson_index = v.lesson_index
  and (coalesce(s.title_es, '') = '' or coalesce(s.description_es, '') = '');
