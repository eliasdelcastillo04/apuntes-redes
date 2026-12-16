/* ==========================================================================
   data-theory.js — Teoría de cátedra: OSI, Switch L2 y Router L3
   Contrato 3: window.OSI_THEORY_DATA
   ========================================================================== */
window.OSI_THEORY_DATA = {
  sections: [
    /* ----------------------------------------------------------------------
       SECCIÓN 1 — ARQUITECTURA OSI Y NODOS INTERMEDIOS
       ---------------------------------------------------------------------- */
    {
      id: "arquitectura-osi",
      badge: "Sección 01 · Modelo OSI",
      title: "Arquitectura OSI y Nodos Intermedios",
      lead: "El modelo OSI (ISO/IEC 7498-1) organiza la comunicación en siete capas jerárquicas. En una red real, los sistemas finales implementan todo el stack, mientras que los nodos intermedios —switch y router— implementan solo un subconjunto inferior: las capas superiores viajan encapsuladas como carga útil, pero el nodo intermedio no las abre ni las procesa.",
      blocks: [
        {
          type: "prose",
          heading: "Principio de Capas y Alcance de Cada Nodo",
          paragraphs: [
            "El modelo OSI no es un protocolo ni una pila concreta: es un marco de referencia que divide el problema de la comunicación en siete capas, cada una con una responsabilidad bien delimitada y que ofrece servicios a la capa inmediatamente superior a través de una interfaz (SAP). El principio rector es la independencia entre niveles: una capa solicita un servicio a la inferior sin conocer cómo se implementa, y solo intercambia lógicamente información con su capa par en el host remoto mediante un protocolo de la misma capa.",
            "En una transmisión real, los datos descienden desde la aplicación del host origen por las capas 7 a 1 (encapsulamiento) y ascienden desde la física del host destino por las capas 1 a 7 (desencapsulamiento). Los nodos intermedios son sistemas abiertos de menor altura arquitectónica: un switch de Capa 2 solo implementa Física y Enlace de Datos; un router de Capa 3 implementa Física, Enlace de Datos y Red. Por eso un switch no necesita una dirección IP para conmutar y un router sí necesita direccionamiento lógico para enrutar entre redes distintas.",
            "Un concepto central de cátedra es el de nodo retransmisor OSI: un sistema intermedio que recibe una PDU por una interfaz, procesa únicamente hasta la capa que tiene implementada (la capa de retransmisión), toma una decisión de reenvío en esa capa y vuelve a emitir la PDU por otra interfaz. El switch es un retransmisor de Capa 2 (relay de tramas); el router es un retransmisor de Capa 3 (relay de paquetes). Ninguno de los dos es un sistema final: no origina ni consume datos de aplicación."
          ]
        },
        {
          type: "list",
          heading: "Las Siete Capas OSI y su Responsabilidad",
          items: [
            { term: "Capa 7 — Aplicación", desc: "Interfaz con el usuario y los procesos de red (HTTP, DNS, SMTP, SSH). Genera los datos de usuario; no se ocupa del transporte ni del direccionamiento." },
            { term: "Capa 6 — Presentación", desc: "Sintaxis y semántica de la información: codificación de caracteres, compresión y cifrado (p. ej. TLS conceptualmente, ASCII/UTF-8, JPEG)." },
            { term: "Capa 5 — Sesión", desc: "Establece, administra y sincroniza diálogos entre aplicaciones: apertura/cierre de sesión, puntos de sincronización, control de turnos." },
            { term: "Capa 4 — Transporte", desc: "Comunicación extremo a extremo entre procesos: multiplexación por puertos, segmentación y reensamblado, control de flujo, control de errores y confiabilidad (TCP) o entrega no confiable (UDP)." },
            { term: "Capa 3 — Red", desc: "Entrega lógica host a host a través de múltiples redes: direccionamiento lógico IP, enrutamiento, reenvío salto a salto, fragmentación y control de tiempo de vida (TTL)." },
            { term: "Capa 2 — Enlace de Datos", desc: "Transferencia confiable de tramas sobre un enlace físico: direccionamiento físico MAC, delimitación y sincronización de trama, detección de errores (FCS/CRC), control de acceso al medio y conmutación local." },
            { term: "Capa 1 — Física", desc: "Transmisión de bits crudos por el medio: niveles eléctricos, ópticos o radioeléctricos, conectores, codificación de línea, sincronización de bit y topología física." }
          ]
        },
        {
          type: "diagram",
          heading: "Host Origen y Destino vs. Switch (L1–L2) vs. Router (L1–L3)",
          caption: "Las líneas punteadas representan comunicación lógica entre capas pares (no un cable físico). El switch solo procesa L1 y L2; el router solo L1, L2 y L3. Las capas superiores del tráfico atraviesan el medio como carga útil opaca, sin ser abiertas por los nodos intermedios.",
          ascii: `   HOST ORIGEN              SWITCH L2               ROUTER L3              HOST DESTINO
   (Sistema Final)         (Nodo Intermedio)       (Nodo Intermedio)        (Sistema Final)

  +----------------+       +----------------+      +----------------+       +----------------+
  | L7 Aplicacion  | . . . . . . . . . . . . . . . . . . . . . . . . . . . . | L7 Aplicacion  |
  | L6 Presentac.  |       |                |      |                |       | L6 Presentac.  |
  | L5 Sesion      | . . . . . . . . . . . . . . . . . . . . . . . . . . . . | L5 Sesion      |
  | L4 Transporte  | . . . . . . . . . . . . . . . . . . . . . . . . . . . . | L4 Transporte  |
  +----------------+       |   NO SUBE      |      |   NO SUBE      |       +----------------+
  | L3 Red         | . . . |   L3 .. L7     | . . .|   L4 .. L7     | . . . | L3 Red         |
  +----------------+       +----------------+      +----------------+       +----------------+
  | L2 Enlace      |<----->| L2 CONMUTA     |<---->| L2 ENLACE      |<----->| L2 Enlace      |
  +----------------+       | (tabla MAC)    |      | (MAC por salto)|       +----------------+
  | L1 Fisica      |=======| L1 Fisica      |======| L1 Fisica      |=======| L1 Fisica      |
  +----------------+       +----------------+      +----------------+       +----------------+
       ^ Enlace 1                ^ Enlace 2              ^ Enlace 3
   Dominio de colision 1    Dominio colision 2      Dominio colision 3`
        },
        {
          type: "table",
          heading: "Qué Procesa y Qué NO Procesa Cada Dispositivo",
          headers: ["Dispositivo", "Capas OSI que implementa", "Capas que NO procesa", "PDU que examina", "Decisión que toma"],
          rows: [
            ["Host origen / destino (Sistema Final)", "L1 a L7 (stack completo)", "Ninguna: es origen y consumidor final del dato", "Datos, Segmento, Paquete, Trama y Bits", "Genera, encapsula, envía y desencapsula para entregar a la aplicación"],
            ["Switch de Capa 2 (Nodo Intermedio)", "L1 Física y L2 Enlace de Datos", "L3 Red, L4 Transporte, L5 Sesión, L6 Presentación, L7 Aplicación", "Trama Ethernet (campos L2 y FCS)", "Conmutación por dirección MAC destino dentro de una VLAN"],
            ["Router de Capa 3 (Nodo Intermedio)", "L1 Física, L2 Enlace de Datos y L3 Red", "L4 Transporte, L5 Sesión, L6 Presentación, L7 Aplicación", "Trama L2 (la quita) y Paquete IP (cabecera L3)", "Enrutamiento/reenvío IP por Longest Prefix Match y nueva trama L2 hacia el próximo salto"]
          ]
        },
        {
          type: "callout",
          tone: "warn",
          title: "Error clásico de examen: «el switch no ve las capas superiores»",
          text: "Las capas superiores sí atraviesan físicamente el switch y el router: los bits del segmento TCP, del pedido HTTP y de la sesión viajan dentro del campo de datos de la trama. Lo que ocurre es que el nodo intermedio no las procesa ni las interpreta: no existe una entidad de Capa 3, 4 o 7 en el switch, ni de Capa 4 a 7 en el router. Decir «no suben» significa que no se desencapsulan hasta esas capas en ese nodo, no que no viajen por el medio."
        },
        {
          type: "callout",
          tone: "info",
          title: "Nodo retransmisor OSI (Relay)",
          text: "Un nodo retransmisor recibe una PDU, la procesa hasta la capa de retransmisión y la reenvía. El switch retransmite a nivel de trama (L2): verifica el FCS, aprende la MAC origen y reenvía la trama intacta. El router retransmite a nivel de paquete (L3): desencapsula la trama, procesa la cabecera IP (TTL, checksum, ruta) y vuelve a encapsular el paquete en una nueva trama L2 para el siguiente salto."
        }
      ]
    },

    /* ----------------------------------------------------------------------
       SECCIÓN 2 — EVOLUCIÓN DE LA PDU
       ---------------------------------------------------------------------- */
    {
      id: "evolucion-pdu",
      badge: "Sección 02 · Encapsulamiento",
      title: "Evolución de la PDU: Datos, Segmento, Paquete, Trama y Bits",
      lead: "Cada capa recibe una unidad de datos de servicio (SDU) de la capa superior, le agrega su propia información de control (PCI: encabezado y, en ciertos casos, trailer) y entrega una PDU a la capa inferior. Al recibir, el proceso inverso (desencapsulamiento) quita exactamente esas cabeceras capa por capa hasta reconstruir los datos originales.",
      blocks: [
        {
          type: "prose",
          heading: "De SDU a PDU: la Fórmula del Encapsulamiento",
          paragraphs: [
            "En terminología OSI, la capa N+1 entrega a la capa N una Unidad de Datos de Servicio (SDU) a través de un punto de acceso al servicio (SAP). La capa N le antepone su Información de Control de Protocolo (PCI), que en la mayoría de los protocolos es una cabecera (header) y en Ethernet incluye además una cola (trailer) de verificación. El resultado es la Unidad de Datos de Protocolo (PDU) de la capa N, fórmula clásica: PDU(N) = PCI(N) + SDU(N), y ese SDU(N) es precisamente la PDU(N+1).",
            "En el host origen, los datos de aplicación (HTTP, DNS, etc.) llegan a Transporte. TCP los divide en segmentos y agrega puertos origen/destino, número de secuencia, número de acuse, flags, ventana y checksum. La capa de Red toma ese segmento como carga útil y le agrega la cabecera IP con direcciones origen y destino, TTL, protocolo, identificación, flags de fragmentación y checksum. La capa de Enlace toma el paquete como payload y agrega la cabecera Ethernet (MAC destino, MAC origen, EtherType; opcionalmente etiqueta 802.1Q) y el trailer FCS. Finalmente la capa Física serializa la trama como una secuencia de bits (más preámbulo y delimitador de inicio de trama a nivel de codificación).",
            "En el host destino el proceso es simétrico: la NIC recibe bits, arma la trama, verifica el FCS, descarta la cabecera y el trailer Ethernet y entrega el paquete IP a la capa de Red; esta verifica el checksum y la dirección destino, quita la cabecera IP y entrega el segmento a Transporte; Transporte reordena y reensambla los segmentos, verifica puertos y checksum y entrega el flujo de bytes a la aplicación."
          ]
        },
        {
          type: "diagram",
          heading: "Esquema Visual de Encapsulamiento por Capa (Host Origen)",
          caption: "Cada capa envuelve a la PDU de la capa superior. Al desencapsular en el host destino se retiran, en orden inverso, FCS/Trailer + Cabecera L2, Cabecera L3 y Cabecera L4.",
          ascii: ` CAPA 7-5  DATOS (SDU)
           +===========================================================+
           |                  DATOS DE APLICACION                      |
           +===========================================================+

 CAPA 4   SEGMENTO (PDU L4 = Cab L4 + Datos)
           +----------------+------------------------------------------+
           | CABECERA TCP   |            DATOS DE APLICACION           |
           | (HDR L4)       |                                          |
           +----------------+------------------------------------------+
           | Puertos, Seq,  |  (payload L4 = datos de usuario)         |
           | Ack, Flags,    |                                          |
           | Ventana, Csum  |                                          |
           +----------------+------------------------------------------+

 CAPA 3   PAQUETE (PDU L3 = Cab L3 + Segmento)
           +-------------+----------------+------------------------------------+
           | CABECERA IP |   CABECERA TCP |        DATOS DE APLICACION         |
           | (HDR L3)    |    (HDR L4)    |                                    |
           +-------------+----------------+------------------------------------+
           | Ver, IHL,   |                |   (payload L3 = segmento L4)       |
           | TOS, Long,  |                |                                    |
           | ID, Flags,  |                |                                    |
           | TTL, Proto, |                |                                    |
           | Csum, IPs   |                |                                    |
           +-------------+----------------+------------------------------------+

 CAPA 2   TRAMA (PDU L2 = Cab L2 + Paquete + Trailer L2)
           +---------+----------+--------+-------------+----------------+---------+
           | PREAM.  | CAB L2   | CAB L3 |   CAB L4    |  DATOS APLIC.  | TRAILER |
           | (Fis.)  | MacDst   |  IP    |    TCP      |                |  FCS    |
           |         | MacSrc   |        |             |                |  (CRC)  |
           |         | EtherType|        |             |                |         |
           +---------+----------+--------+-------------+----------------+---------+
           | 7B+1B   | 14B (+4B | 20B+   | 20B +       |  Payload L2    | 4 bytes |
           | sincr.  | si VLAN) | opc.   | opc.        |  = paquete L3  |         |
           +---------+----------+--------+-------------+----------------+---------+

 CAPA 1   BITS (PDU L1 = flujo serializado por el medio)
           0 1 1 0 1 0 0 1 1 1 0 1 0 0 1 0 1 1 0 0 1 ... (senales en el medio)`
        },
        {
          type: "diagram",
          heading: "Desencapsulamiento en el Host Destino (Proceso Inverso)",
          caption: "Las cabeceras se retiran como las capas de una cebolla, de afuera hacia adentro: primero L2, luego L3, después L4. Cada capa entrega a la superior exactamente su PDU como SDU.",
          ascii: ` TRAMA RECIBIDA:  [ Cab L2 | Cab L3 | Cab L4 | DATOS | FCS ]
                         |          \         \        \       |
        L1 -> L2:  verifica FCS y MAC destino; RETIRA Cab L2 + FCS
                         v
 PAQUETE L3:              [ Cab L3 | Cab L4 | DATOS ]
                         |          \         \       |
        L2 -> L3:  verifica checksum IP y IP destino; RETIRA Cab L3
                         v
 SEGMENTO L4:                          [ Cab L4 | DATOS ]
                         |                   \        |
        L3 -> L4:  verifica puertos, Seq y checksum TCP; RETIRA Cab L4
                         v
 DATOS L5-L7:                                    [ DATOS ]
                         |
        L4 -> Aplicacion: reensambla el flujo y lo entrega al proceso destino`
        },
        {
          type: "list",
          heading: "Contenido Clave de Cada PDU",
          items: [
            { term: "Datos (L7–L5)", desc: "Información de usuario o mensaje de aplicación. Las capas 5, 6 y 7 no cambian la dirección ni el encaminamiento; agregan semántica de sesión, formato y cifrado al flujo." },
            { term: "Segmento (L4)", desc: "Cabecera de transporte (TCP: puertos origen/destino, número de secuencia, acuse, flags SYN/ACK/FIN/RST/PSH/URG, ventana, checksum, opciones; UDP: puertos, longitud, checksum). El payload es el dato de aplicación." },
            { term: "Paquete (L3)", desc: "Datagrama IP: versión, longitud de cabecera (IHL), DSCP/ECN, longitud total, identificación, flags (DF, MF), desplazamiento de fragmento, TTL, protocolo (6=TCP, 17=UDP, 1=ICMP), checksum de cabecera, IP origen e IP destino. El payload es el segmento L4." },
            { term: "Trama (L2)", desc: "Ethernet: MAC destino (6 B), MAC origen (6 B), EtherType/Longitud (2 B), etiqueta 802.1Q opcional (4 B), payload (paquete L3), FCS (4 B). El preámbulo y el SFD pertenecen a la capa física/codificación." },
            { term: "Bits (L1)", desc: "Representación física de la trama: voltajes, pulsos de luz o símbolos RF. Incluye sincronización (preámbulo), codificación de línea y velocidad de transmisión." }
          ]
        },
        {
          type: "table",
          heading: "Resumen de Encabezados, Payload y Trailer por Capa",
          headers: ["Capa OSI", "PDU", "Header (PCI)", "Payload (SDU)", "Trailer", "Dirección que agrega"],
          rows: [
            ["7–5", "Datos", "No aplica en el modelo (metadatos de aplicación/sesión)", "Datos de usuario", "No", "No aplica"],
            ["4 Transporte", "Segmento", "TCP/UDP: puertos, seq/ack, flags, ventana, checksum", "Datos de aplicación", "No (el checksum está en el header)", "Puertos (procesos), extremo a extremo"],
            ["3 Red", "Paquete", "IP: versión, IHL, longitud, ID, flags, offset, TTL, protocolo, checksum, IPs", "Segmento L4", "No", "Dirección IP lógica (host a host)"],
            ["2 Enlace", "Trama", "Ethernet: MAC destino, MAC origen, EtherType (+ VLAN opcional)", "Paquete L3", "Sí: FCS (CRC de 32 bits)", "Dirección MAC física (salto a salto)"],
            ["1 Física", "Bits", "Preámbulo/SFD a nivel de codificación física", "Trama serializada", "No", "Ninguna (señal en el medio)"]
          ]
        },
        {
          type: "callout",
          tone: "info",
          title: "Tamaños de referencia (Ethernet estándar, MTU 1500 B)",
          text: "Cabecera Ethernet sin VLAN: 14 bytes; FCS: 4 bytes; preámbulo + SFD: 8 bytes (no cuentan en la trama). Cabecera IPv4 mínima: 20 bytes; cabecera TCP mínima: 20 bytes; UDP: 8 bytes. Con MTU 1500, el payload máximo de un segmento TCP es MSS = 1500 − 20 (IP) − 20 (TCP) = 1460 bytes. Trama Ethernet mínima: 64 bytes (sin preámbulo) y máxima estándar: 1518 bytes (1522 con etiqueta 802.1Q)."
        }
      ]
    },

    /* ----------------------------------------------------------------------
       SECCIÓN 3 — SWITCH DE CAPA 2
       ---------------------------------------------------------------------- */
    {
      id: "switch-capa-2",
      badge: "Sección 03 · Capa 2",
      title: "Análisis Profundo del Switch de Capa 2",
      lead: "El switch es un puente multipuerto transparente (IEEE 802.1D) que conmuta tramas Ethernet en función de la dirección MAC destino. Aprende dinámicamente qué MAC está en cada puerto, microsegmenta el medio en dominios de colisión independientes y reenvía sin modificar las direcciones ni las cabeceras de red.",
      blocks: [
        {
          type: "prose",
          heading: "Puente Multipuerto y Microsegmentación",
          paragraphs: [
            "Un switch moderno es un puente multipuerto que opera en el nivel de Enlace de Datos. Cada puerto constituye un segmento dedicado y, en modo full-duplex, un dominio de colisión propio: desaparece la contención por el medio compartido que existía en los hubs (half-duplex con CSMA/CD) y cada host dispone de todo el ancho de banda del enlace en cada sentido. A este fenómeno se lo denomina microsegmentación: la LAN se divide en muchos pequeños segmentos punto a punto conmutados.",
            "El switch toma decisiones por trama, no por paquete IP. Para ello mantiene una tabla de reenvío conocida como tabla MAC o tabla CAM (Content Addressable Memory), donde asocia dirección MAC, puerto de salida, VLAN y temporizador de envejecimiento (aging, típicamente 300 segundos). La conmutación es transparente para los hosts: no requiere configuración en los extremos ni cambia las direcciones MAC.",
            "En modo store-and-forward el switch almacena la trama completa, verifica el FCS (CRC-32) y descarta tramas corruptas, runt (< 64 B) o gigantes (> 1518/1522 B según configuración) antes de reenviar. Las variantes cut-through y fragment-free comienzan a reenviar antes de recibir toda la trama, reduciendo latencia a costa de poder propagar tramas corruptas."
          ]
        },
        {
          type: "list",
          heading: "Operación de la Tabla MAC/CAM: Learning, Forwarding, Flooding y Filtering",
          items: [
            { term: "Learning (aprendizaje)", desc: "Al ingresar una trama por el puerto P, el switch examina la MAC origen y la registra en la tabla CAM como «MAC origen → puerto P» con marca de tiempo. Si ya existía en otro puerto, actualiza la entrada (el host se movió). El aprendizaje ocurre antes de decidir el reenvío." },
            { term: "Forwarding (reenvío)", desc: "Si la MAC destino está en la tabla y el puerto de salida es distinto del de entrada, el switch reenvía la trama únicamente por ese puerto. Es una conmutación unicast conocida." },
            { term: "Filtering (filtrado)", desc: "Si la MAC destino está registrada en el mismo puerto por el que ingresó la trama (p. ej. host A envía a host B detrás de un hub o del mismo puerto), el switch descarta la trama y no la reenvía a otros puertos." },
            { term: "Flooding (inundación)", desc: "Si la MAC destino es unicast desconocida, el switch reenvía la trama por todos los puertos de la misma VLAN excepto el de ingreso. Las tramas broadcast (FF:FF:FF:FF:FF:FF) siempre se inundan dentro de la VLAN; las multicast se inundan salvo que exista IGMP snooping." },
            { term: "Aging (envejecimiento)", desc: "Las entradas no refrescadas se eliminan tras el tiempo configurado para liberar memoria y evitar reenviar hacia hosts que ya no están en ese puerto." },
            { term: "Excepción VLAN (802.1Q)", desc: "El switch no solo lee MAC: también clasifica la trama por VLAN. Cada VLAN es una instancia lógica de conmutación independiente con su propia tabla CAM. En enlaces trunk puede insertar, retirar o reescribir la etiqueta 802.1Q (4 bytes, VID de 12 bits, PCP, DEI), lo que constituye la única modificación legítima de la cabecera Ethernet." }
          ]
        },
        {
          type: "diagram",
          heading: "Topología: Dominios de Colisión y Dominio de Broadcast con Switch",
          caption: "Cada puerto del switch es un dominio de colisión independiente. Todos los puertos de la misma VLAN comparten un único dominio de broadcast, salvo que las VLAN los separen lógicamente o que un router transfiera el tráfico entre subredes.",
          ascii: `          VLAN 10 (Administracion)                 VLAN 20 (Servidores)
          =========================                 ====================

   HOST A --(p1)                        (p5)-- HOST C
      |            +------------------+            |
      +----------- |   SWITCH L2      | -----------+
   HOST B --(p2)   |  Tabla CAM/VLAN  | (p6)-- HOST D
      |            |  p1: AA:..:01    |            |
      +----------- |  p2: AA:..:02    | -----------+
                   |  p5: CC:..:0C    |
                   |  p6: DD:..:0D    |
                   +------------------+
                     |   |       |   |
                    p3   p4     p7   p8
                     |   |       |   |
                  [R1 G0/0.10  G0/0.20]  <- Router (inter-VLAN routing L3)
                         |
                   (cada puerto del switch = dominio de colision propio)

  DOMINIOS DE COLISION:  p1 | p2 | p3 | p4 | p5 | p6 | p7 | p8   (ocho dominios,
                         uno por puerto fisico; un hub en p1 los compartiria)
  DOMINIOS DE BROADCAST: 2 dominios logicos (VLAN 10 y VLAN 20) si hay VLANs,
                         separados por el router; sin VLANs seria 1 solo dominio.`
        },
        {
          type: "table",
          heading: "Ejemplo de Tabla MAC/CAM del Switch",
          headers: ["Dirección MAC", "Puerto", "VLAN", "Tipo", "Edad (s)", "Origen del aprendizaje"],
          rows: [
            ["AA:AA:AA:00:00:01", "G0/1", "10", "Dinámica", "42", "MAC origen de trama recibida desde Host A"],
            ["AA:AA:AA:00:00:02", "G0/2", "10", "Dinámica", "118", "MAC origen de trama recibida desde Host B"],
            ["BB:BB:BB:00:00:01", "G0/3", "10", "Dinámica", "17", "MAC origen de trama recibida desde Router G0/0"],
            ["DD:DD:DD:00:00:50", "G0/6", "20", "Dinámica", "203", "MAC origen de trama recibida desde Host D"],
            ["FF:FF:FF:FF:FF:FF", "—", "—", "No se aprende", "—", "Broadcast: se inunda en la VLAN, nunca se registra"]
          ]
        },
        {
          type: "prose",
          heading: "Qué Cabeceras Lee el Switch y Qué NO Modifica",
          paragraphs: [
            "El switch lee la cabecera Ethernet: MAC destino (para decidir el puerto de salida), MAC origen (para aprender en la tabla CAM), EtherType (0x0800 IPv4, 0x86DD IPv6, 0x8100 802.1Q, 0x0806 ARP), la etiqueta 802.1Q si existe y el FCS para verificar integridad. Con esa información basta para conmutar.",
            "El switch NO modifica las direcciones MAC origen ni destino, NO decrementa el TTL, NO recalcula el checksum IP, NO abre ni altera las cabeceras TCP/UDP y NO toca las direcciones IP: el paquete IP viaja idéntico de extremo a extremo. En conmutación store-and-forward recalcula el FCS en la salida (el CRC se regenera por transmisión), pero la trama reenviada conserva todos sus campos de cabecera. La salvedad es 802.1Q en enlaces trunk: agregar o quitar la etiqueta VLAN es la única alteración de cabecera L2 admitida, y no afecta a L3/L4."
          ]
        },
        {
          type: "table",
          heading: "Comparación de Alcances: Dominio de Colisión vs. Dominio de Broadcast",
          headers: ["Concepto", "Definición", "Unidad que lo delimita", "Efecto del Switch L2", "Efecto del Router L3"],
          rows: [
            ["Dominio de colisión", "Conjunto de dispositivos que compiten por el mismo medio y cuyas tramas pueden colisionar (relevante en half-duplex)", "Puerto físico / segmento de capa 1", "Lo divide: un dominio de colisión por puerto (microsegmentación); en full-duplex no hay colisiones", "Lo separa aún más: cada interfaz es un nuevo dominio de colisión"],
            ["Dominio de broadcast", "Conjunto de dispositivos que reciben una trama broadcast (FF:FF:FF:FF:FF:FF) o una inundación por MAC desconocida", "VLAN / segmento lógico de capa 2", "NO lo divide por defecto: todos los puertos pertenecen al mismo dominio de broadcast; solo lo divide si se configuran VLANs", "Sí lo delimita: el router no reenvía broadcasts; es frontera de dominio de broadcast entre redes"],
            ["Excepción VLAN", "Cada VLAN es un dominio de broadcast independiente dentro del mismo switch, aislado lógicamente aunque comparta hardware", "Etiqueta 802.1Q / configuración de VLAN", "Con VLANs, el switch crea varios dominios de broadcast y requiere L3 para interconectarlos", "Hace el enrutamiento inter-VLAN (router-on-a-stick o SVI en switch L3)"]
          ]
        },
        {
          type: "callout",
          tone: "warn",
          title: "El switch no es un firewall de dominios de broadcast",
          text: "Conectar otro switch a un puerto libre extiende el mismo dominio de broadcast a todo lo que se conecte. Un switch de Capa 2 solo aísla broadcasts si se configuran VLANs (y aun así, la separación es lógica, no enrutada). Para comunicar dos VLAN o dos subredes distintas se necesita una función de Capa 3 (router o switch multicapa). Además, si la MAC destino es desconocida, el flooding inicial es normal y esperado: no es un error de configuración."
        }
      ]
    },

    /* ----------------------------------------------------------------------
       SECCIÓN 4 — ROUTER DE CAPA 3
       ---------------------------------------------------------------------- */
    {
      id: "router-capa-3",
      badge: "Sección 04 · Capa 3",
      title: "Análisis Profundo del Router de Capa 3",
      lead: "El router interconecta redes lógicas distintas. Opera en Capa 3: recibe una trama L2, la desencapsula, examina la cabecera IP, decide la mejor ruta mediante Longest Prefix Match, actualiza TTL y checksum, resuelve la MAC del próximo salto con ARP y re-encapsula el paquete en una nueva trama L2.",
      blocks: [
        {
          type: "prose",
          heading: "Routing vs. Forwarding: Plano de Control y Plano de Datos",
          paragraphs: [
            "Conviene distinguir dos funciones complementarias. El routing (enrutamiento) es la función del plano de control que construye y mantiene la tabla de enrutamiento (RIB): decide qué caminos existen hacia cada prefijo destino, intercambiando información con routers vecinos mediante protocolos dinámicos (OSPF, EIGRP, RIP, BGP) o rutas estáticas, y eligiendo según métrica y distancia administrativa. El forwarding (reenvío) es la función del plano de datos que, paquete por paquete y en tiempo real, consulta la tabla (FIB), aplica Longest Prefix Match y conmuta el paquete desde la interfaz de entrada hacia la interfaz de salida.",
            "El direccionamiento del router es lógico: cada interfaz activa tiene una dirección IP con su máscara y pertenece a una subred distinta (p. ej. G0/0 192.168.1.1/24 y G0/1 10.0.0.1/30 o /24). A diferencia del switch, que aprende MAC de origen, el router no «aprende hosts»: aprende prefijos de red. Los hosts finales no conocen la topología completa; solo deciden si el destino está en su propia subred (entrega local por ARP) o fuera de ella (entregan al gateway predeterminado)."
          ]
        },
        {
          type: "list",
          heading: "Campos de la Cabecera IPv4 que Evalúa el Router",
          items: [
            { term: "Versión e IHL", desc: "Verifica que sea IPv4 (4) y que la longitud de cabecera sea válida (mínimo 20 bytes, con opciones hasta 60)." },
            { term: "Longitud total e Identificación/Flags/Offset", desc: "Determina el tamaño del paquete para compararlo con la MTU de la interfaz de salida; usa ID, DF, MF y offset si debe fragmentar." },
            { term: "TTL (Time To Live)", desc: "Evita bucles de enrutamiento. El router decrementa TTL en 1; si resulta 0 (llegó con TTL 1), descarta el paquete y envía ICMP Time Exceeded (tipo 11, código 0) al origen." },
            { term: "Protocolo", desc: "Indica el payload (6=TCP, 17=UDP, 1=ICMP, 47=GRE); el router no procesa ese payload (salvo filtrado/ACL o NAT)." },
            { term: "Checksum de cabecera", desc: "Se verifica al recibir y se recalcula tras decrementar TTL, porque el campo TTL forma parte de la suma de verificación de la cabecera IP." },
            { term: "IP origen e IP destino", desc: "La IP destino es la clave de búsqueda de la ruta. El router no cambia IP origen ni destino en el reenvío estándar (NAT es una función adicional que sí puede traducirlas)." }
          ]
        },
        {
          type: "diagram",
          heading: "Ciclo Completo de Reenvío del Router (Desencapsular → Evaluar L3 → ARP → Re-encapsular)",
          caption: "El router procesa la trama hasta L3, nunca hasta L4. La trama L2 de entrada se destruye y se construye una trama L2 nueva con las MAC del siguiente salto; el paquete IP se conserva con TTL decrementado y checksum actualizado.",
          ascii: `  PASO 1: LLEGADA (Interfaz G0/0, dominio de broadcast 192.168.1.0/24)
  +--------------------------------------------------------------------------+
  | TRAMA L2 ENTRANTE:                                                       |
  | [ MacDst=BB:01 | MacSrc=AA:01 | EtherType=0x0800 | PAQUETE IP | FCS ]    |
  +--------------------------------------------------------------------------+
        | verifica FCS, reconoce su propia MAC destino (o broadcast) y
        | RETIRA cabecera/trailer L2. La trama muere aqui.
        v
  PASO 2: EVALUACION L3 (paquete IP: IPsrc=192.168.1.10, IPdst=10.0.0.50)
  +--------------------------------------------------------------------------+
  | 1) Verifica version, IHL y checksum de cabecera IP.                      |
  | 2) Comprueba TTL: si TTL <= 1 -> descarta + ICMP Time Exceeded.          |
  |    Si TTL = 64 -> TTL = 63 y RECALCULA checksum de cabecera IP.          |
  | 3) Busca IP destino en la tabla de enrutamiento con LONGEST PREFIX MATCH:|
  |      10.0.0.0/24  -> interfaz G0/1, directamente conectada  (ELEGIDA)     |
  |      10.0.0.0/8   -> via 10.0.0.2 (menos especifica)                      |
  |      0.0.0.0/0    -> gateway por defecto (menos especifica)               |
  | 4) Si no hay ruta -> descarta + ICMP Destination Unreachable.            |
  +--------------------------------------------------------------------------+
        |
        v
  PASO 3: RESOLUCION ARP DEL PROXIMO SALTO (Interfaz G0/1, 10.0.0.0/24)
  +--------------------------------------------------------------------------+
  | ARP Request (broadcast L2, FF:FF:FF:FF:FF:FF en G0/1): "¿Quien tiene     |
  | 10.0.0.50?" -> ARP Reply unicast de Host B: "10.0.0.50 es DD:DD:..:50".  |
  | Se guarda en cache ARP. Si el next-hop no fuera directamente conectado,  |
  | se resuelve la MAC del router del siguiente salto, no la del host final.  |
  +--------------------------------------------------------------------------+
        |
        v
  PASO 4: RE-ENCAPSULAMIENTO L2 Y SALIDA (Interfaz G0/1)
  +--------------------------------------------------------------------------+
  | TRAMA L2 NUEVA:                                                          |
  | [ MacDst=DD:50 | MacSrc=CC:01 | EtherType=0x0800 | PAQUETE IP | FCS ]    |
  |   ^ MAC Host B    ^ MAC G0/1                       ^ mismo paquete, pero  |
  |                                                     TTL=63 y checksum    |
  |                                                     IP recalculado        |
  +--------------------------------------------------------------------------+
        | serializa a bits por el medio (L1) hacia Host B
        v
  NOTA: IPsrc e IPdst NO cambian. Solo cambian TTL, checksum IP, MAC origen,
        MAC destino y FCS. Las cabeceras TCP/UDP permanecen intactas.`
        },
        {
          type: "table",
          heading: "Ejemplo de Tabla de Enrutamiento y Longest Prefix Match",
          headers: ["Prefijo destino", "Máscara / CIDR", "Interfaz de salida", "Próximo salto (Next Hop)", "Origen / Métrica", "¿Coincide con 10.0.0.50?"],
          rows: [
            ["192.168.1.0", "255.255.255.0 (/24)", "G0/0", "Directamente conectada", "Conectada (AD 0, métrica 0)", "No"],
            ["10.0.0.0", "255.255.255.0 (/24)", "G0/1", "Directamente conectada", "Conectada (AD 0, métrica 0)", "Sí → 24 bits comunes (ELEGIDA)"],
            ["10.0.0.0", "255.0.0.0 (/8)", "G0/2", "10.1.0.2", "Estática (AD 1, métrica 0)", "Sí → 8 bits comunes (menos específica)"],
            ["0.0.0.0", "0.0.0.0 (/0)", "G0/1", "10.0.0.2", "Ruta por defecto / gateway", "Sí → 0 bits comunes (último recurso)"],
            ["10.0.0.64", "255.255.255.224 (/27)", "G0/1", "Directamente conectada", "Conectada (AD 0, métrica 0)", "No (10.0.0.50 no está en 10.0.0.64/27)"]
          ]
        },
        {
          type: "prose",
          heading: "Longest Prefix Match: la Regla de Oro del Reenvío IP",
          paragraphs: [
            "Ante varias rutas que coinciden con la IP destino, el router NO elige la de menor métrica ni la primera que encuentra: elige la ruta más específica, es decir, aquella cuyo prefijo tiene la mayor cantidad de bits en 1 en la máscara (la máscara más larga). Para 10.0.0.50, las rutas 10.0.0.0/24, 10.0.0.0/8 y 0.0.0.0/0 coinciden, pero /24 es la más específica y se impone. La ruta por defecto 0.0.0.0/0 solo se usa si ninguna otra coincide. Este mecanismo permite tablas jerárquicas y agregación de rutas (sumarización CIDR) sin ambigüedad.",
            "Si existen dos rutas con el mismo prefijo y la misma longitud, se desempata por distancia administrativa (confiabilidad de la fuente: conectada 0, estática 1, EIGRP 90, OSPF 110, RIP 120) y, si persiste el empate, por métrica del protocolo. Si aun así empatan, se puede instalar balanceo de carga (ECMP) o elegir según configuración."
          ]
        },
        {
          type: "callout",
          tone: "warn",
          title: "Lo que el router modifica y lo que jamás modifica",
          text: "En reenvío IPv4 estándar el router MODIFICA: TTL (resta 1), checksum de cabecera IP (se recalcula), dirección MAC origen (la de su interfaz de salida), dirección MAC destino (la del próximo salto o host final) y FCS de la nueva trama. NO modifica: direcciones IP origen y destino, puertos ni cabeceras TCP/UDP, ni el payload. La excepción explícita es NAT (traducción de direcciones/puertos), que es una función separada y no forma parte del reenvío básico. Otro error típico: creer que el router reensambla fragmentos; los fragmentos se reensamblan únicamente en el host destino."
        }
      ]
    },

    /* ----------------------------------------------------------------------
       SECCIÓN 5 — RIGOR CONCEPTUAL DE CÁTEDRA
       ---------------------------------------------------------------------- */
    {
      id: "rigor-conceptual",
      badge: "Sección 05 · Rigor Conceptual",
      title: "Rigor Conceptual de Cátedra: Servicios, Alcance y Unidades",
      lead: "Tres distinciones separan una respuesta universitaria sólida de una descriptiva: comunicación vertical por SAP y primitivas frente a comunicación lógica horizontal entre pares; alcance extremo a extremo en L4 frente a reenvío salto a salto en L2/L3; y segmentación en Capa 4 frente a fragmentación en Capa 3 condicionada por la MTU.",
      blocks: [
        {
          type: "prose",
          heading: "Comunicación Vertical (SAP y Primitivas) vs. Comunicación Lógica Horizontal",
          paragraphs: [
            "La comunicación vertical ocurre dentro de un mismo sistema entre capas adyacentes. La capa N ofrece un servicio a la capa N+1 a través de un SAP (Service Access Point), que identifica el punto de acceso a ese servicio (por ejemplo, los puertos TCP son SAPs de la capa de transporte hacia la aplicación; el tipo de protocolo EtherType es un punto de demultiplexación entre L2 y L3). La capa superior entrega un SDU a través del SAP y la capa inferior lo transporta valiéndose de primitivas de servicio: REQUEST (la capa superior solicita el servicio), INDICATION (la capa inferior notifica un evento a la superior), RESPONSE (la superior responde a una indicación) y CONFIRM (la inferior confirma la finalización de la solicitud).",
            "La comunicación horizontal es lógica y ocurre entre entidades pares (peer layers) de dos sistemas distintos: la capa de Transporte del host A intercambia segmentos con la capa de Transporte del host B mediante TCP; la capa de Red del host A intercambia paquetes con la de Red del host B mediante IP; la capa de Enlace del host A intercambia tramas con la del switch o router mediante Ethernet. Los pares se comunican mediante un protocolo común: la información de control de protocolo (PCI) que cada uno agrega es leída e interpretada por su par remoto. Físicamente, no hay un cable directo entre capas pares: los datos bajan verticalmente por todos los niveles del origen, cruzan el medio y suben verticalmente por el destino. La flecha horizontal es una abstracción lógica, no un camino físico."
          ]
        },
        {
          type: "diagram",
          heading: "Comunicación Vertical (SAP) vs. Comunicación Lógica Horizontal entre Pares",
          caption: "Las flechas punteadas horizontales son diálogos lógicos entre protocolos pares; las flechas verticales son el flujo real de SDU/PDU a través de SAPs dentro de cada host. El switch solo participa en L2 y L1; el router participa en L3, L2 y L1.",
          ascii: `   HOST ORIGEN                        RED                        HOST DESTINO
  +------------+                                                +------------+
  |  L4 (A)    | . . . . . . . . . . . . . . . . . . . . . . . . |  L4 (B)    | <-- par logico L4-L4
  |  TCP       |         par logico extremo a extremo            |  TCP       |
  +------------+                                                +------------+
       |   ^                                                        |   ^
       |   |  SAP + primitivas (vertical)                           |   |  SAP + primitivas
       v   |                                                        v   |
  +------------+                                                +------------+
  |  L3 (A)    | . . . . . . . . . . . . . . . . . . . . . . . . |  L3 (B)    | <-- par logico L3-L3
  |  IP        |         direccionamiento logico host a host     |  IP        |
  +------------+                                                +------------+
       |   ^                                                        |   ^
       v   |                                                        v   |
  +------------+    +-----------+      +-----------+        +------------+
  |  L2 (A)    |===>| SWITCH L2 |=====>| ROUTER L3 |=======>|  L2 (B)    | <-- par logico L2-L2
  |  Ethernet  |    | (retrans. |      | (retrans. |        |  Ethernet  |     solo por salto
  +------------+    |  L2)      |      |  L3)      |        +------------+
       |   ^        +-----------+      +-----------+              |   ^
       v   |             |                  |                     v   |
  +------------+    +-----------+      +-----------+        +------------+
  |  L1 (A)    |----|  L1/SW    |------|  L1/RT    |--------|  L1 (B)    | <-- medio fisico
  +------------+    +-----------+      +-----------+        +------------+`
        },
        {
          type: "table",
          heading: "Alcance de la Comunicación por Capa: Extremo a Extremo vs. Salto a Salto",
          headers: ["Capa", "Alcance de la comunicación", "Dirección / identificador", "Entidades que procesan la cabecera", "Unidad (PDU)", "Consecuencia de examen"],
          rows: [
            ["1 Física", "Por enlace físico (salto a salto)", "Ninguno (señal)", "Transceptores, hubs, interfaces de todos los nodos", "Bits", "Cada tramo del medio es independiente; no hay direccionamiento"],
            ["2 Enlace de Datos", "Salto a salto (hop-to-hop): solo el enlace entre nodos adyacentes", "Dirección MAC (48 bits)", "Hosts, switch y la interfaz de entrada/salida de cada router", "Trama", "Las MAC origen/destino cambian en cada salto; el switch decide aquí y no ve IP"],
            ["3 Red", "Extremo a extremo lógico (host a host), implementado con reenvío salto a salto", "Dirección IP lógica (32/128 bits)", "Hosts y routers; el switch no procesa L3", "Paquete", "Las IP origen/destino se conservan de extremo a extremo; el TTL se decrementa en cada router"],
            ["4 Transporte", "Extremo a extremo (process-to-process): solo hosts finales", "Puertos (16 bits) / sockets", "Únicamente los sistemas finales; ningún nodo intermedio", "Segmento", "La confiabilidad, el reensamblado y el control de flujo son extremo a extremo; el switch y el router no participan"],
            ["5–7 Sesión/Present./Aplic.", "Extremo a extremo entre procesos de aplicación", "Metadatos de aplicación/sesión", "Únicamente sistemas finales", "Datos", "Viajan como payload opaco para la red"]
          ]
        },
        {
          type: "prose",
          heading: "Segmentación en Capa 4 vs. Fragmentación en Capa 3 (MTU)",
          paragraphs: [
            "La segmentación es una función de la Capa 4 (típicamente TCP). TCP recibe un flujo continuo de bytes de la aplicación y lo divide en segmentos de tamaño limitado por el MSS (Maximum Segment Size), negociado en el handshake (con MTU Ethernet 1500 e IPv4/TCP sin opciones, MSS = 1460 bytes). Cada segmento lleva puertos origen/destino, número de secuencia, acuse, flags, ventana y su propio checksum, de modo que es una unidad de transporte autónoma e independiente: puede seguir una ruta distinta, llegar desordenado, perderse y retransmitirse, y el TCP destino lo reordena y reensambla usando los números de secuencia. La segmentación es una decisión del emisor de transporte y es transparente para la red: los routers no saben que un paquete es «parte» de un flujo TCP.",
            "La fragmentación es una función de la Capa 3 (IP). Ocurre cuando un datagrama IP es más grande que la MTU (Maximum Transmission Unit) del enlace de salida por el que debe transmitirse (p. ej. un router recibe un paquete de 1500 bytes y debe salir por un enlace de 576 o 1400 bytes). El router divide el datagrama en tantos fragmentos como sea necesario. Cada fragmento es un paquete IP completo con su propia cabecera IP (20 bytes), el mismo campo Identificación, el bit MF (More Fragments) en 1 salvo el último, y el campo Desplazamiento de fragmento (Fragment Offset) medido en unidades de 8 bytes que indica la posición del payload original. Los fragmentos pueden viajar por rutas diferentes y el reensamblado se realiza ÚNICAMENTE en la capa de Red del host destino, nunca en routers intermedios. Si se pierde un fragmento, se descarta el datagrama completo y la capa superior deberá retransmitir (en TCP, el segmento afectado).",
            "IP también provee control: si el bit DF (Don't Fragment) está en 1 y la MTU del enlace es menor que el paquete, el router no puede fragmentar, descarta el paquete y devuelve a la fuente un ICMP «Destination Unreachable — Fragmentation Needed and DF Set» (tipo 3, código 4) incluyendo la MTU del enlace, lo que habilita Path MTU Discovery (PMTUD). En IPv6 la fragmentación solo la realiza el host origen (los routers IPv6 no fragmentan; informan «Packet Too Big»)."
          ]
        },
        {
          type: "table",
          heading: "Segmentación L4 vs. Fragmentación L3: Cuadro Diferencial",
          headers: ["Criterio", "Segmentación", "Fragmentación"],
          rows: [
            ["Capa responsable", "Capa 4 Transporte (TCP; UDP no segmenta, solo multiplexa datagramas)", "Capa 3 Red (IPv4; en IPv6 solo el host origen)"],
            ["Disparador", "Flujo de aplicación y tamaño MSS negociado / ventana del receptor", "Tamaño del datagrama IP mayor que la MTU del enlace de salida"],
            ["Unidad resultante", "Segmento TCP (cabecera TCP propia + datos)", "Fragmento IP (cabecera IP propia + porción del payload)"],
            ["Campos de cabecera que intervienen", "Puertos, número de secuencia, acuse, flags, ventana, checksum TCP, MSS", "Identificación IP (mismo valor), flags MF/DF, Fragment Offset (en unidades de 8 bytes), Longitud total, checksum IP"],
            ["Quién la realiza", "Host origen (emisor del transporte)", "Router en el camino (IPv4) o host origen; nunca un switch"],
            ["Dónde se reensambla", "Host destino, en Capa 4 (TCP), usando números de secuencia", "Host destino, en Capa 3 (IP), antes de entregar el payload a Capa 4; los routers intermedios no reensamblan"],
            ["Independencia de ruta", "Cada segmento puede seguir rutas distintas y retransmitirse individualmente", "Cada fragmento puede seguir rutas distintas; si se pierde uno se descarta todo el datagrama"],
            ["Relación con MTU", "MSS se deriva de la MTU para evitar fragmentación (MSS = MTU − 20 IP − 20 TCP)", "Se activa precisamente cuando el paquete excede la MTU; DF=1 produce ICMP Fragmentation Needed (PMTUD)"],
            ["Transparencia para capas superiores", "Es el servicio visible de transporte: orden, confiabilidad, control de flujo", "Es transparente para L4 en el host destino (L3 reensambla antes de entregar); no es visible para TCP/UDP"],
            ["Ejemplo numérico", "MSS 1460 B: un archivo de 5 MB se envía como miles de segmentos independientes", "MTU de salida 1400 B y paquete de 1500 B: 20 B cabecera + 1380 B payload por fragmento (múltiplo de 8); el último lleva MF=0"]
          ]
        },
        {
          type: "callout",
          tone: "warn",
          title: "No confundir los términos en el examen",
          text: "Un switch de Capa 2 no segmenta ni fragmenta: conmuta tramas. Un router de Capa 3 fragmenta si debe adaptar un paquete a una MTU menor y el bit DF lo permite, pero nunca segmenta en Capa 4 ni reensambla fragmentos. La segmentación pertenece al transporte extremo a extremo y se reensambla en el host destino por TCP; la fragmentación pertenece a la red y se reensambla en el host destino por IP. Decir «el router divide el segmento TCP» es un error conceptual grave."
        },
        {
          type: "table",
          heading: "Primitivas de Servicio OSI y su Significado",
          headers: ["Primitiva", "Dirección", "Significado", "Ejemplo conceptual"],
          rows: [
            ["REQUEST", "Capa superior → capa inferior", "La capa N+1 solicita a la capa N la prestación de un servicio", "Transporte pide a Red enviar un paquete hacia 10.0.0.50"],
            ["INDICATION", "Capa inferior → capa superior", "La capa N informa a la N+1 que ocurrió un evento o llegó una PDU de su par", "Red indica a Transporte que arribó un paquete destinado a este host"],
            ["RESPONSE", "Capa superior → capa inferior", "La capa N+1 responde a una indicación previa de la capa N", "Aplicación responde a una solicitud de conexión entrante"],
            ["CONFIRM", "Capa inferior → capa superior", "La capa N confirma a la N+1 la finalización de una solicitud previa", "Enlace confirma que la trama fue transmitida correctamente"]
          ]
        }
      ]
    },

    /* ----------------------------------------------------------------------
       SECCIÓN 6 — SÍNTESIS COMPARATIVA
       ---------------------------------------------------------------------- */
    {
      id: "sintesis-comparativa",
      badge: "Sección 06 · Síntesis",
      title: "Síntesis Comparativa: Host, Switch L2 y Router L3",
      lead: "La siguiente matriz integra todos los criterios de la cátedra para responder con precisión cualquier pregunta de examen final que compare sistemas finales y nodos intermedios.",
      blocks: [
        {
          type: "table",
          heading: "Matriz Comparativa Integral",
          headers: ["Criterio", "Host (Sistema Final)", "Switch L2 (Nodo Intermedio)", "Router L3 (Nodo Intermedio)"],
          rows: [
            ["Capa OSI máxima", "Capa 7 Aplicación (stack completo L1–L7)", "Capa 2 Enlace de Datos (L1–L2)", "Capa 3 Red (L1–L3)"],
            ["Capas que NO procesa", "Ninguna: origina y consume datos", "L3, L4, L5, L6 y L7", "L4, L5, L6 y L7"],
            ["PDU principal que maneja", "Datos → Segmento → Paquete → Trama → Bits (todas)", "Trama Ethernet (entrada y salida); Bits en L1", "Trama L2 (entrada) → Paquete IP (procesa) → Trama L2 nueva (salida)"],
            ["Direccionamiento que interpreta", "MAC (L2), IP (L3), puertos (L4); direcciones de aplicación", "Solo dirección MAC (48 bits); VLAN ID si hay 802.1Q. No usa IP para conmutar", "Direcciones IP por interfaz (L3) y MAC de las interfaces (L2); no usa puertos L4"],
            ["Tabla o estructura de decisión", "Caché ARP, tabla de ruteo del host, sockets y búferes TCP", "Tabla MAC/CAM: MAC ↔ puerto, VLAN, aging", "Tabla de enrutamiento RIB/FIB (prefijos CIDR) y tabla/caché ARP"],
            ["Criterio de decisión", "¿Destino en mi subred? → ARP/entrega local; si no → gateway predeterminado", "Busca MAC destino en CAM: forwarding si es conocida, flooding si es desconocida/broadcast, filtering si sale por el mismo puerto", "Longest Prefix Match sobre IP destino; desempate por distancia administrativa y métrica; luego resolución ARP del próximo salto"],
            ["Dominios de colisión", "Su interfaz pertenece a un dominio de colisión (o es punto full-duplex)", "Divide en uno por puerto físico: microsegmentación; en full-duplex no hay colisiones", "Cada interfaz es un dominio de colisión separado; además separa redes"],
            ["Dominios de broadcast", "Todos los hosts de su misma subred/VLAN comparten dominio de broadcast", "Por defecto NO divide: todos los puertos son un mismo dominio de broadcast; las VLAN (802.1Q) crean varios dominios lógicos", "Sí divide: no reenvía broadcasts; cada interfaz es frontera de un dominio de broadcast distinto"],
            ["Modificación de cabeceras", "Construye todas las cabeceras al encapsular y las retira al desencapsular; decrementa TTL? No: el host origen fija TTL y el destino no lo decrementa al entregar", "No modifica MAC origen/destino, IP, TTL, checksum IP ni L4. Puede añadir/quitar etiqueta 802.1Q en trunk y recalcula FCS en cada salida", "Modifica TTL (−1) y checksum IP; reemplaza cabecera Ethernet (MAC origen = interfaz de salida, MAC destino = próximo salto) y FCS. No cambia IP origen/destino ni L4 (salvo NAT)"],
            ["Encapsulamiento / desencapsulamiento", "Encapsula descendiendo L7→L1 y desencapsula ascendiendo L1→L7", "No desencapsula más allá de L2: recibe trama, verifica FCS y la reenvía íntegra (misma cabecera L2 en conmutación estándar)", "Desencapsula L2 → procesa L3 → re-encapsula en nueva L2 para el siguiente salto"],
            ["Relación con ARP", "Resuelve MAC del destino local o del gateway; mantiene caché ARP", "No ejecuta ARP ni entiende IP; el ARP broadcast es una trama más que se inunda dentro de la VLAN", "Resuelve la MAC del próximo salto (o del host final en red directamente conectada) en la interfaz de salida; mantiene tabla ARP"],
            ["Alcance de su decisión", "Extremo a extremo en L4 (proceso a proceso)", "Salto a salto dentro de un dominio L2/VLAN", "Extremo a extremo lógico en L3 (host a host), salto a salto en el reenvío"],
            ["Ejemplos típicos", "PC, servidor, notebook, impresora de red, cámara IP", "Switch de acceso, distribución o core; bridge inalámbrico (con matices)", "Router de borde, router de sucursal, firewall/router, switch multicapa en función L3"],
            ["Errores típicos de examen", "Creer que el host decide la ruta completa salto a salto", "Decir que el switch «enruta por IP», que «cambia MAC» o que «divide dominios de broadcast sin VLAN»", "Decir que el router «segmenta TCP», «reensambla fragmentos», «cambia IP origen/destino» o «procesa puertos»"]
          ]
        },
        {
          type: "prose",
          heading: "Síntesis Final: Una Sola Trama, Tres Niveles de Lectura",
          paragraphs: [
            "Cuando Host A (192.168.1.10/24, MAC AA:AA:AA:00:00:01) envía datos a Host B (10.0.0.50/24, MAC DD:DD:DD:00:00:50) cruzando un switch L2 y un router L3, el host A encapsula datos en un segmento TCP, este en un paquete IP con origen 192.168.1.10 y destino 10.0.0.50 (TTL inicial p. ej. 64) y este en una trama Ethernet dirigida a la MAC del gateway (BB:BB:BB:00:00:01). El switch lee esa trama, aprende la MAC origen, busca la MAC destino en su tabla CAM y la reenvía por el puerto del router sin tocar un solo bit de las cabeceras L2/L3/L4.",
            "El router recibe la trama, verifica el FCS, comprueba que la MAC destino es la suya, retira la cabecera y el trailer L2 y examina el paquete IP: valida versión y checksum, decrementa TTL a 63, recalcula el checksum de cabecera, consulta la tabla de enrutamiento y aplica Longest Prefix Match eligiendo la ruta 10.0.0.0/24 directamente conectada por G0/1 (más específica que /8 o la ruta por defecto). Luego usa ARP en G0/1 para obtener la MAC del destino o del próximo salto y re-encapsula el paquete IP en una nueva trama con MAC origen CC:01 (G0/1) y MAC destino DD:DD:DD:00:00:50.",
            "Host B recibe la trama, verifica FCS y MAC destino, desencapsula L2, entrega el paquete a L3, verifica IP destino y checksum, retira la cabecera IP y entrega el segmento a L4, que valida puertos, checksum y números de secuencia, reensambla el flujo y lo entrega a la aplicación. Resultado: las direcciones IP nunca cambiaron, las MAC cambiaron en cada salto, el TTL se decrementó una sola vez (en el router) y cada dispositivo actuó exclusivamente en las capas que tiene implementadas."
          ]
        },
        {
          type: "callout",
          tone: "info",
          title: "Regla mnemotécnica de cátedra",
          text: "Switch = «lee MAC, aprende origen, decide destino, no cambia nada (salvo VLAN)». Router = «quita L2, mira IP, resta TTL, busca prefijo más largo, pregunta ARP, pone nueva L2». Host = «todo el stack: encapsula al bajar, desencapsula al subir»."
        }
      ]
    }
  ],

  /* ========================================================================
     PREGUNTAS ORALES DE EXAMEN FINAL (exactamente 3)
     ======================================================================== */
  oralQuestions: [
    {
      id: 1,
      topic: "Nodos intermedios OSI, switch L2 vs. router L3 y dominios de red",
      question: "Explique por qué un switch de Capa 2 no necesita una dirección IP para conmutar tramas mientras que un router de Capa 3 sí requiere direccionamiento lógico. Indique qué capas no suben a procesar en cada dispositivo y relacione esto con la separación entre dominios de colisión y dominios de broadcast, incluyendo la excepción VLAN.",
      modelAnswer: [
        "El switch es un nodo retransmisor de Capa 2: implementa únicamente Física y Enlace de Datos. Recibe una trama Ethernet, verifica su FCS, lee la MAC origen para aprenderla en la tabla CAM asociada al puerto de ingreso y lee la MAC destino para decidir el reenvío. No necesita IP porque su decisión de conmutación es local al dominio de enlace y se basa exclusivamente en direcciones MAC; las capas 3 a 7 no suben a procesar en el switch, aunque viajen encapsuladas dentro del payload de la trama.",
        "El router es un nodo retransmisor de Capa 3: implementa Física, Enlace de Datos y Red. Debe conectar redes lógicas distintas, por lo que cada interfaz requiere una dirección IP y máscara que la identifique dentro de una subred. Para decidir por dónde reenviar un paquete consulta su tabla de enrutamiento aplicando Longest Prefix Match, decrementa TTL y recalcula el checksum IP. Las capas 4 a 7 no suben a procesar en el router: no abre puertos TCP/UDP ni interpreta la aplicación.",
        "Respecto de los dominios, el switch microsegmenta: cada puerto físico es un dominio de colisión independiente y en full-duplex desaparecen las colisiones. Sin embargo, por defecto todos los puertos del switch comparten un mismo dominio de broadcast, porque las tramas broadcast (FF:FF:FF:FF:FF:FF) y las unicast desconocidas se inundan por todos los puertos de la VLAN. La excepción son las VLAN 802.1Q: el switch puede configurar varias VLAN, cada una con su propia tabla CAM y su propio dominio de broadcast lógico, a costa de necesitar una función de Capa 3 para enrutar entre ellas.",
        "El router es la frontera natural del dominio de broadcast: no reenvía broadcasts entre interfaces, de modo que cada red conectada constituye un dominio de broadcast distinto. Así, el switch separa dominios de colisión pero no dominios de broadcast (salvo VLAN); el router separa dominios de broadcast y además cada interfaz suya es un dominio de colisión propio. En cuanto a cabeceras, el switch no modifica MAC, IP, TTL ni puertos (solo puede insertar o quitar la etiqueta 802.1Q en un trunk), mientras que el router desencapsula L2, modifica TTL y checksum IP y re-encapsula en una nueva trama L2 con las MAC del siguiente salto."
      ],
      rubricPoints: [
        "Identifica al switch como nodo retransmisor L2 (procesa L1–L2) y al router como nodo retransmisor L3 (procesa L1–L3), aclarando que L3–L7 en el switch y L4–L7 en el router no se procesan pero sí viajan como payload.",
        "Explica que el switch conmuta por MAC usando tabla CAM (learning, forwarding, flooding, filtering) y no requiere IP; que el router enruta por IP usando tabla de enrutamiento y Longest Prefix Match.",
        "Distingue correctamente dominio de colisión (por puerto en el switch; microsegmentación) de dominio de broadcast (compartido por todos los puertos de la VLAN en el switch; delimitado por el router).",
        "Menciona la excepción VLAN/802.1Q: el switch puede separar dominios de broadcast lógicamente y requiere Capa 3 para interconectarlos; el router no reenvía broadcasts.",
        "Precisa qué modifica cada dispositivo: el switch no altera MAC/IP/TTL/L4 (solo etiqueta VLAN y FCS), el router cambia MAC por salto, decrementa TTL y recalcula checksum IP sin cambiar IP origen/destino."
      ]
    },
    {
      id: 2,
      topic: "Trazado completo de reenvío extremo a extremo: encapsulamiento, CAM, TTL, LPM y ARP",
      question: "Trace el recorrido completo de una solicitud desde el Host A (IP 192.168.1.10/24, MAC AA:AA:AA:00:00:01) hacia el Host B (IP 10.0.0.50/24, MAC DD:DD:DD:00:00:50) a través de un Switch L2 y un Router L3 con gateway 192.168.1.1 (MAC BB:BB:BB:00:00:01). Detalle las PDUs, qué decide y modifica cada dispositivo, cómo intervienen la tabla CAM, la tabla de enrutamiento, el TTL, el checksum y ARP.",
      modelAnswer: [
        "En el Host A, la aplicación entrega datos a Transporte, que arma un segmento TCP con puertos origen y destino, número de secuencia, flags y checksum. Red encapsula el segmento en un paquete IP con origen 192.168.1.10, destino 10.0.0.50, TTL inicial (por ejemplo 64), protocolo TCP y checksum de cabecera. Como 10.0.0.50 no pertenece a su subred 192.168.1.0/24, Enlace decide enviar al gateway predeterminado 192.168.1.1: consulta su caché ARP y, si no tiene la MAC, emite un ARP Request broadcast para obtener BB:BB:BB:00:00:01. Luego arma la trama Ethernet con MAC destino BB:BB:BB:00:00:01, MAC origen AA:AA:AA:00:00:01, EtherType 0x0800 y FCS, y Física serializa los bits.",
        "El Switch L2 recibe la trama por su puerto de acceso. Verifica el FCS, aprende en su tabla CAM que la MAC origen AA:AA:AA:00:00:01 está en ese puerto y busca la MAC destino BB:BB:BB:00:00:01. Si aún no la conoce, inunda la trama por todos los puertos de la VLAN excepto el de ingreso (flooding); cuando el router responde, el switch aprende BB:BB:BB:00:00:01 en el puerto del router y desde entonces reenvía esas tramas solo por ese puerto (forwarding). El switch no modifica MAC origen/destino, no toca la IP, no decrementa el TTL ni recalcula el checksum IP: la trama llega al router esencialmente intacta.",
        "El Router L3 recibe la trama por G0/0. En L2 verifica el FCS, comprueba que la MAC destino BB:BB:BB:00:00:01 es la de su interfaz, retira la cabecera y el trailer Ethernet y entrega el paquete IP a la capa de Red. En L3 verifica versión, IHL y checksum de cabecera, y si el TTL es mayor que 1 lo decrementa en 1 (64 → 63) y recalcula el checksum de cabecera porque TTL forma parte de la suma de verificación; si TTL llegara en 1, descartaría el paquete y generaría ICMP Time Exceeded. A continuación consulta su tabla de enrutamiento para 10.0.0.50 aplicando Longest Prefix Match: la ruta 10.0.0.0/24 directamente conectada por G0/1 es más específica que 10.0.0.0/8 o 0.0.0.0/0 y resulta elegida. El paquete se fragmenta solo si su tamaño excede la MTU de salida y DF lo permite.",
        "Para re-encapsular, el router necesita la MAC del siguiente salto en la red 10.0.0.0/24. Consulta su caché ARP para 10.0.0.50; si no está, envía un ARP Request broadcast por G0/1 («¿Quién tiene 10.0.0.50?») y el Host B responde con un ARP Reply unicast indicando DD:DD:DD:00:00:50, que el router almacena. El router arma entonces una nueva trama Ethernet: MAC destino DD:DD:DD:00:00:50, MAC origen CC:01 (su interfaz G0/1, según el escenario), EtherType 0x0800, el mismo paquete IP con TTL 63 y checksum actualizado, y un FCS nuevo. Las IP origen 192.168.1.10 y destino 10.0.0.50 y las cabeceras TCP no se modifican.",
        "El Host B recibe la trama: L1 la entrega como bits, L2 verifica FCS y MAC destino, retira la cabecera y el trailer L2 y entrega el paquete a L3. Red verifica checksum e IP destino propia; como el paquete está destinado a él, no lo reenvía ni vuelve a decrementar el TTL (el TTL solo lo decrementan los routers en tránsito), retira la cabecera IP y entrega el segmento a Transporte. TCP valida puertos, checksum y número de secuencia, reensambla el flujo y lo entrega a la aplicación. En síntesis: las MAC cambiaron en cada salto (AA→BB en el tramo host-switch-router, luego CC→DD en el tramo router-host), las IP permanecieron constantes de extremo a extremo, el TTL se decrementó una vez en el router y el switch solo conmutó por CAM.",
      ],
      rubricPoints: [
        "Determina correctamente que 10.0.0.50 está fuera de 192.168.1.0/24 y por eso el host envía la trama a la MAC del gateway (BB:BB:BB:00:00:01) y no a la del Host B.",
        "Describe la operación del switch: learning de MAC origen, búsqueda CAM, flooding si es desconocida y forwarding posterior; sin modificar MAC/IP/TTL/L4.",
        "Explica el procesamiento del router en orden: desencapsular L2, validar IP, decrementar TTL y recalcular checksum, aplicar Longest Prefix Match (10.0.0.0/24 elegida sobre /8 y /0), ARP del siguiente salto y re-encapsular con nuevas MAC.",
        "Diferencia direccionamiento por salto (MAC origen/destino cambian en cada enlace) de direccionamiento extremo a extremo (IP origen/destino permanecen), y aclara que el TTL solo lo decrementan los routers.",
        "Completa el cierre en el Host B: desencapsulamiento L2 → L3 → L4, reensamblado TCP y entrega a la aplicación; menciona ARP Request broadcast / Reply unicast y caché ARP."
      ]
    },
    {
      id: 3,
      topic: "Comunicación vertical/horizontal, alcance por capa y segmentación L4 vs. fragmentación L3",
      question: "Diferencie con rigor la comunicación vertical (SAP y primitivas) de la comunicación lógica horizontal entre pares, explique el alcance extremo a extremo en Capa 4 frente al reenvío salto a salto en Capas 2 y 3, y contraste la segmentación de Capa 4 con la fragmentación de Capa 3 indicando qué campos intervienen, qué dispositivo realiza cada proceso y dónde se reensambla.",
      modelAnswer: [
        "La comunicación vertical es la que ocurre dentro de un mismo sistema entre capas adyacentes a través de un SAP (Service Access Point): la capa N+1 entrega un SDU a la capa N mediante primitivas REQUEST, INDICATION, RESPONSE y CONFIRM, y la capa N le presta su servicio agregando su PCI para formar la PDU (PDU = PCI + SDU) que entrega a N−1. Así, los datos bajan encapsulándose desde la aplicación hasta la física en el host origen y suben desencapsulándose en el destino.",
        "La comunicación horizontal es lógica: cada capa intercambia información con su capa par en el sistema remoto mediante un protocolo de la misma capa. La Capa 4 del Host A dialoga con la Capa 4 del Host B (TCP), la Capa 3 con la Capa 3 remota (IP) y la Capa 2 con el nodo adyacente (Ethernet). No existe un camino físico directo entre capas pares: la flecha horizontal es conceptual y se materializa a través del descenso y ascenso vertical por el stack. Los nodos intermedios solo implementan hasta la capa que procesan: el switch hasta L2 y el router hasta L3.",
        "El alcance varía por capa. La Capa 1 es por enlace físico. La Capa 2 es salto a salto (hop-to-hop): la dirección MAC solo tiene validez local en el enlace y las MAC origen/destino cambian en cada salto; el switch decide en L2 y no ve las capas superiores. La Capa 3 tiene alcance extremo a extremo lógico de host a host: las direcciones IP origen y destino se conservan durante todo el trayecto, aunque su reenvío se ejecute salto a salto en cada router. La Capa 4 es estrictamente extremo a extremo (proceso a proceso): puertos, números de secuencia, control de flujo, confiabilidad y reensamblado solo existen en los hosts finales; ningún switch ni router procesa la cabecera TCP/UDP.",
        "La segmentación es una función de Capa 4 ejecutada por el host origen (TCP). Toma el flujo de bytes de la aplicación y lo divide en segmentos limitados por el MSS (por ejemplo 1460 bytes con MTU 1500, restando 20 B de IP y 20 B de TCP). Cada segmento lleva cabecera TCP propia con puertos, número de secuencia, acuse, flags, ventana y checksum, constituye una unidad de transporte independiente, puede seguir una ruta distinta, perderse y retransmitirse, y es reensamblado en el host destino por TCP gracias a los números de secuencia.",
        "La fragmentación es una función de Capa 3 (IP) que se dispara cuando un datagrama excede la MTU del enlace de salida (por ejemplo, paquete de 1500 B por un enlace de 1400 B). La realiza el router en IPv4 (o el host origen; en IPv6 solo el host origen). Cada fragmento lleva su propia cabecera IP con el mismo campo Identificación, el bit MF en 1 salvo el último, el Desplazamiento de fragmento en unidades de 8 bytes, su longitud y checksum propios. Los fragmentos pueden seguir rutas distintas, pero el reensamblado ocurre únicamente en la capa de Red del host destino, nunca en routers intermedios; si se pierde un fragmento se descarta el datagrama completo. Si DF=1 y la MTU es menor, el router descarta el paquete y devuelve ICMP Fragmentation Needed (tipo 3, código 4) para Path MTU Discovery. En conclusión, un router nunca segmenta en L4 ni reensambla fragmentos, y un switch no fragmenta ni segmenta: solo conmuta tramas."
      ],
      rubricPoints: [
        "Distingue comunicación vertical (SAP, primitivas, SDU/PCI/PDU dentro del mismo host) de comunicación lógica horizontal entre entidades pares remotas, aclarando que no es un camino físico directo.",
        "Caracteriza correctamente el alcance: L2 salto a salto con MAC que cambian por enlace; L3 extremo a extremo lógico con IP constantes y reenvío salto a salto; L4 extremo a extremo solo entre hosts finales.",
        "Explica la segmentación L4: TCP en el host origen, MSS derivado de la MTU, cabecera TCP con puertos/número de secuencia/checksum, retransmisión independiente y reensamblado en el host destino.",
        "Explica la fragmentación L3: disparada por MTU, cabecera IP propia por fragmento con Identificación, MF, Fragment Offset en múltiplos de 8, DF e ICMP Fragmentation Needed/PMTUD; reensamblado solo en el host destino.",
        "Concluye con la separación de responsabilidades: el switch solo conmuta L2, el router fragmenta en L3 si corresponde pero no segmenta en L4 ni reensambla, y la Capa 4 permanece extremo a extremo."
      ]
    }
  ]
};
