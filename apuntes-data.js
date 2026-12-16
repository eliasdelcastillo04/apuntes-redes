window.APUNTES = [
  {
    id: "interfaces-entre-capas",
    title: "Interfaces entre Capas en Arquitecturas de Red (OSI vs. TCP/IP)",
    date: "14 dic 2026",
    markdown: `# Interfaces entre Capas en Arquitecturas de Red (OSI vs. TCP/IP)

En una arquitectura de red, la comunicación vertical dentro de un mismo equipo ocurre a través de **interfaces** ubicadas entre cada par de capas contiguas. Cada interfaz define qué operaciones y servicios primitivos ofrece la capa inferior a la capa inmediatamente superior, minimizando la información que se transfiere entre niveles y permitiendo reemplazar la implementación interna de una capa sin afectar a las demás.

En el modelo teórico **OSI**, estas interacciones se formalizan mediante **primitivas de servicio** (*solicitud*, *indicación*, *respuesta* y *confirmación*) con sus respectivos parámetros, y **Puntos de Acceso al Servicio (SAP)** para identificar a los usuarios de la capa superior. En cambio, en la pila práctica **TCP/IP**, una de sus desventajas teóricas es que no distingue con tanta rigidez entre interfaces, protocolos y servicios, aunque en la práctica cada capa interactúa con sus capas adyacentes mediante interfaces bien definidas.

A continuación se detalla qué existe y cómo funciona la interfaz entre cada par de capas, desde el usuario hasta el medio físico:

## 1. Interfaz Usuario ↔ Capa de Aplicación

- **Rol:** La Capa de Aplicación (Capa 7 en OSI / Capa 5 en TCP/IP) es la más cercana al usuario y determina la interfaz del sistema con el usuario final.
- **Funcionamiento:** Suministra servicios de red directamente a las aplicaciones de usuario (como navegadores web o clientes de correo), identificando a los participantes de la comunicación y los recursos disponibles.

## 2. Interfaces en las Capas Superiores (OSI vs. TCP/IP)

Aquí aparece una diferencia estructural importante entre ambos modelos:

- **En el Modelo OSI (Capas 7, 6 y 5):** Existen interfaces separadas entre Aplicación ↔ Presentación, Presentación ↔ Sesión y Sesión ↔ Transporte:
  - **Aplicación ↔ Presentación:** La capa de Aplicación entrega los datos a Presentación para que esta garantice que el destino pueda interpretarlos mediante un formato común (traducción de formatos, compresión y cifrado).
  - **Presentación ↔ Sesión:** La capa de Sesión brinda sus servicios a la capa de Presentación, sincronizando el diálogo entre ambos hosts y administrando el establecimiento, intercambio y cierre de las sesiones.
  - **Sesión ↔ Transporte:** La capa de Sesión entrega los datos a través de esta interfaz hacia la capa de Transporte.
- **En el Modelo TCP/IP:** Todas las funciones de aplicación, representación, codificación y control de diálogo se unifican en una sola **Capa de Aplicación**. Por lo tanto, no hay interfaces intermedias de Presentación ni Sesión, sino que la aplicación interactúa directamente con la capa de Transporte.

## 3. Interfaz Aplicación (o Sesión) ↔ Transporte

Es la frontera identificada formalmente como **Interfaz de Aplicación/Transporte**.

- **Qué ofrece:** Aísla a las aplicaciones superiores de la tecnología, el diseño y las imperfecciones de la subred subyacente mediante un conjunto estándar de primitivas.
- **Cómo se implementa (Sockets y APIs):** Generalmente es provista por el sistema operativo para comunicar los componentes de software de aplicación con los protocolos de transporte (TCP o UDP). Se materializa a través de APIs como **BSD Sockets** (el estándar de facto en UNIX), **TLI/XTI**, **Winsock**, **MacTCP** u **Open Transport**. En este nivel, el *socket* actúa como la interfaz o "puerta" de comunicación bidireccional (*full-duplex*) entre procesos.
- **Direccionamiento (SAP):** Los puntos de acceso en esta interfaz se denominan **TSAP** (*Transport Service Access Point*), conocidos en Internet como **puertos**. Permiten la multiplexación y demultiplexación, es decir, que múltiples procesos de aplicación compartan la capa de transporte.
- **Parámetros que cruzan:** Cuando la aplicación invoca la primitiva de transporte (por ejemplo, \`connect()\`, \`send()\` o una llamada a procedimiento), pasa los datos de usuario junto con parámetros como la dirección destino y el TSAP/puerto destino.

## 4. Interfaz Transporte ↔ Red / Internet

Es la frontera identificada formalmente como **Interfaz de Transporte/Red**.

- **Qué ocurre:** La entidad de Transporte le entrega su unidad de datos (**TPDU**, como un segmento TCP o datagrama UDP) a la capa de Red (IP) mediante una llamada o primitiva para que esta la envíe de origen a destino a través de la red. Para la capa de Red, la cabecera de transporte no es visible: trata toda la TPDU como datos útiles (*payload*).
- **Direccionamiento (SAP):** El punto de acceso que identifica a una entidad de transporte como usuaria del servicio de red se denomina **NSAP** (*Network Service Access Point*).
- **Primitivas de IP:** En su interfaz con la capa superior, el protocolo IP proporciona dos primitivas de servicio principales:
  - \`Send\` (envío): Utilizada por la capa superior para solicitar la transmisión de una unidad de datos.
  - \`Deliver\` (entrega): Utilizada por IP para notificar a la capa superior la llegada de una unidad de datos.

Ambas operan pasando como parámetros las direcciones globales de red (IP) de origen y destino.

## 5. Interfaz Red / Internet ↔ Enlace de Datos / Acceso a la Red

Es la frontera entre la Capa 3 (Red / Internet) y la Capa 2 (Enlace de Datos / Acceso a la Red).

- **Qué ocurre:** La capa de Red entrega el paquete o datagrama IP hacia abajo para que la capa de Enlace lo prepare y encapsule en una trama (como Ethernet IEEE 802.3 o PPP) capaz de viajar por el enlace físico local. En sentido ascendente, la capa de Enlace notifica errores a la capa superior y entrega el paquete desencapsulado al módulo de Red correspondiente.
- **Identificación del protocolo de red:** La capa de Acceso a la Red debe identificar qué protocolo de capa superior transporta la trama. Por ejemplo, en entornos de Doble Pila (*Dual Stack*), en la interfaz entre la subred e Internet se utilizan identificadores de tipo de protocolo (como \`0x0800\` para entregar a IPv4 y \`0x86dd\` para entregar a IPv6).
- **Subcapa LLC:** En las redes LAN bajo estándares IEEE 802, la parte superior de la Capa 2 se denomina subcapa de **Control de Enlace Lógico (LLC)**, encargada de brindar la interfaz hacia los protocolos de la capa de Red.

## 6. Interfaz Enlace de Datos ↔ Capa Física

- **Qué ocurre:** La Capa de Enlace de Datos (que gestiona el direccionamiento físico MAC, el control de acceso al medio y el entramado) pasa la trama lista hacia la Capa Física.
- **Función de la Capa Física en esta frontera:** Toma esa estructura y la convierte en secuencias de bits sin procesar, encargándose de la codificación de señales (eléctricas, ópticas o electromagnéticas) y de la sincronización a nivel de bit entre transmisor y receptor.

## 7. Interfaz Capa Física ↔ Medio de Transmisión

- **Qué ocurre:** En la base de la pila, la Capa Física define la interfaz física directa entre el dispositivo transmisor (por ejemplo, la computadora) y el medio de transmisión o la red.
- **Qué especifica:** Establece las características eléctricas, mecánicas, de procedimiento y funcionales para activar, mantener y desactivar el enlace físico, incluyendo niveles de voltaje, temporización, velocidades de transmisión, distancias máximas, tipos de conectores físicos y disposición de pines.

## ⚡ Particularidad en TCP/IP: Interfaces Directas (Salto de Capas)

A diferencia del modelo rígido de OSI, la arquitectura TCP/IP no exige utilizar todas las capas secuencialmente. Es posible que ciertas aplicaciones o protocolos invoquen directamente los servicios de capas inferiores saltándose niveles intermedios:

- Protocolos de control o enrutamiento (como **ICMP**, **IGMP**, **OSPF** o **RSVP**) interactúan directamente sobre IP sin pasar por Transporte (TCP/UDP).
- Aplicaciones que no requieren TCP/UDP ni enrutamiento entre redes pueden invocar directamente los servicios de IP o de la Capa de Acceso a la Red.

## 📊 Tabla Resumen de Interfaces entre Capas

| Frontera entre Capas | Nombre / Materialización | Punto de Acceso (SAP) / Identificador | Datos / Primitivas que cruzan |
| :--- | :--- | :--- | :--- |
| **Aplicación ↔ Presentación ↔ Sesión** *(solo OSI)* | Interfaces de capas superiores | — | Datos de aplicación, formato común, control de diálogo |
| **Aplicación ↔ Transporte** | Interfaz Aplicación/Transporte *(Sockets BSD, TLI, Winsock)* | TSAP / Puertos | Datos de aplicación, primitivas de socket (\`socket\`, \`connect\`, \`send\`, \`recv\`) |
| **Transporte ↔ Red (Internet)** | Interfaz Transporte/Red | NSAP | TPDU (Segmento/Datagrama UDP), primitivas IP (\`Send\`, \`Deliver\`) |
| **Red ↔ Enlace de Datos** | Interfaz Red / Acceso a la Red *(subcapa LLC en IEEE 802)* | Identificador de protocolo (ej. \`0x0800\` IPv4, \`0x86dd\` IPv6) | Paquetes / Datagramas IP, notificación de errores |
| **Enlace de Datos ↔ Física** | Interfaz Enlace / Física | — | Tramas hacia bits |
| **Física ↔ Medio** | Interfaz física con el medio | Conectores físicos y pines | Flujo de bits convertido en señales físicas |`
  },
  {
    id: "dispositivos-de-red-y-dominios",
    title: "Dispositivos de Red, Interconexión y Dominios de Colisión y Broadcast",
    date: "14 dic 2026",
    markdown: `# Dispositivos de Red, Interconexión y Dominios de Colisión y Broadcast

En las distintas unidades teóricas y en la bibliografía de la materia, el equipamiento de red se divide entre **dispositivos de interconexión (o sistemas intermedios)** —que conforman la infraestructura de comunicación— y **dispositivos terminales (o sistemas finales)**.

---

## 1. Los 6 Dispositivos Centrales de Interconexión (Teoría 4)

Son los equipos estudiados específicamente para conectar redes de área local (LAN) o computadoras distantes, clasificados según la capa del modelo OSI en la que operan y el tipo de dirección que analizan:

### A. Capa 1 — Física
Operan exclusivamente a nivel de **bits** y señales eléctricas, ópticas o inalámbricas, sin capacidad para leer direcciones ni filtrar el tráfico:

- **Repetidor (*Repeater*):**
  - **Función:** Dispositivo con un puerto de entrada y uno de salida cuya función es **regenerar y retemporizar las señales** de red a nivel de bits.
  - **Uso:** Permite superar el desvanecimiento (atenuación) por la distancia, aumentando tanto el alcance del medio de transmisión como la cantidad de nodos conectados. También se emplea en comunicaciones inalámbricas.
  - **Limitación:** No filtra tráfico (todos los bits que llegan al repetidor se reenvían a todos los demás segmentos) ni segmenta la red (mantiene un único dominio de colisión y de broadcast).

- **Concentrador (*Hub*):**
  - **Función:** Es un **repetidor multipuerto** (habitualmente de 4, 8, 12 o 24 bocas) que combina amplificación, retemporización y conectividad.
  - **Uso:** Se utiliza para crear un punto de conexión central económico y sencillo, aumentando la confiabilidad física (la falla en un cable individual no afecta al resto de la red).
  - **Limitación:** Al igual que el repetidor, reenvía todo dato recibido por un puerto hacia todos los demás puertos y no segmenta la red (mantiene un único dominio de colisión y de broadcast).

### B. Capa 2 — Enlace de Datos
Operan procesando **tramas** y utilizando **direcciones físicas (MAC)**:

- **Puente (*Bridge*):**
  - **Función:** Conecta segmentos de una LAN (que utilicen el mismo protocolo) y **toma decisiones de transferencia** para mejorar el rendimiento. Emplea **tablas de direcciones físicas (MAC)** para filtrar el tráfico: analiza las tramas entrantes y las reenvía a otro segmento o las descarta si el destino es local, logrando que el tráfico local permanezca en su segmento.
  - **Ventajas y limitaciones:** Controla el flujo de datos, maneja errores de transmisión y **reduce los dominios de colisión** (áreas donde los paquetes pueden interferir entre sí). Como desventaja, puede generar cuellos de botella y no detiene el tráfico de difusión, pudiendo provocar **tormentas de broadcast**.

- **Conmutador (*Switch*):**
  - **Función:** Es un **puente multipuerto** que reemplaza a los hubs para concentrar la conectividad y hacer más eficiente la transmisión de datos. Conmuta los datos **únicamente hacia el puerto específico** donde está conectado el host destino.
  - **Microsegmentación y rendimiento:** Aplica **microsegmentación** (cada puerto actúa como un micropuente individual que otorga el ancho de banda total a la estación conectada). Ofrece bajos niveles de latencia, alta velocidad y soporte para **redes LAN virtuales (VLAN)** para segmentar una red física en subredes lógicas. *(En la bibliografía también se mencionan los **conmutadores de Capa 3** y conmutadores ATM).*
  - **Dominios:** Divide los dominios de colisión (crea dominios independientes por puerto), pero **todos los hosts conectados al switch siguen perteneciendo al mismo dominio de broadcast**.

### C. Capa 3 — Red / Internet
Operan con **paquetes**, **direccionamiento lógico (IP)** y ejecutan el protocolo IP en el modelo TCP/IP:

- **Enrutador (*Router*):**
  - **Función:** Dispositivo de conmutación de paquetes que **interconecta redes y subredes distintas** (posee interfaces **LAN y WAN**, además de una conexión directa a consola para configuración). Permite la comunicación entre computadoras en cualquier parte del mundo.
  - **Procesos principales:** Ejecuta dos tareas centrales:
    1. **Reenvío:** Examinar la dirección de red de cada paquete entrante, buscar en su **tabla de enrutamiento** (alojada en RAM) y conmutarlo hacia la línea o puerto de salida adecuado.
    2. **Enrutamiento:** Ejecutar algoritmos y protocolos de enrutamiento interior (**IGP** como RIP, IGRP, EIGRP u OSPF) o entre Sistemas Autónomos para construir y actualizar dichas tablas según métricas como densidad del tráfico, medio o ancho de banda.
  - **Segmentación y latencia:** Produce el **nivel más alto de segmentación**, ya que separa tanto los dominios de colisión como los **dominios de broadcast**. Por la complejidad de su procesamiento, opera con mayor nivel de latencia que un switch. En cada subred, la interfaz del router conectada a la LAN actúa como **gateway predeterminado** (*default gateway*) para los dispositivos. *(En diseño de backbone se distinguen además routers centrales o **core** y de borde o **edge**).*

### D. Capa 7 — Aplicación

- **Pasarela (*Gateway*):**
  - **Función:** Opera a nivel de **Capa de Aplicación** y sirve como punto de entrada o salida utilizado para interconectar redes o sistemas **completamente distintos**.
  - **Uso:** Actúa como **traductor** entre dos sistemas que no utilizan los mismos protocolos de comunicación, formatos de estructuras de datos, lenguajes o arquitecturas, traduciendo la información de la red emisora al formato de la red destino. En la práctica también se configura en una red local para dar acceso hacia una red exterior o Internet mediante **Traducción de Direcciones de Red (NAT)** y enmascaramiento de IP (*IP Masquerading*).

---

## 2. Dispositivos de Enlace WAN y Comunicación Serial (Teoría 5 y Bibliografía)

Al conectar redes locales con proveedores de servicios (ISP) o enlaces de área amplia, intervienen otros dispositivos y roles físicos:

- **Módem / CSU-DSU:** El módem transforma un flujo de bits digitales en señales analógicas y viceversa (incluyendo variantes como módem telefónico, módem DSL, cable módem y módem de distancia limitada dentro de edificios).
- **Roles DCE y DTE:** En los enlaces WAN, el módem (o CSU/DSU) actúa como **DCE (*Equipo de Comunicación de Datos*)**, suministrando los servicios de temporización (*clocking*) y adaptando los datos para la red del proveedor. El router del cliente o equipo terminal en el otro extremo actúa como **DTE (*Equipo Terminal de Datos*)**, ajustándose a esa temporización. *(En redes RDSI cumplen roles equivalentes el equipo terminal **TE** y el terminador de red **NT**).*

---

## 3. Otros Dispositivos de Acceso Inalámbrico y Seguridad (Bibliografía)

- **Punto de Acceso (*Access Point* - AP):** En redes LAN inalámbricas (estándar IEEE 802.11), es la entidad que funciona como estación y brinda acceso a los equipos inalámbricos hacia el sistema de distribución.
- **Cortafuegos (*Firewall*):** Equipo intermedio ubicado entre la red interna (LAN) y redes externas como Internet para proveer seguridad y control de acceso.

---

## 4. Dispositivos Terminales o Sistemas Finales (*End Systems*)

A diferencia de todos los anteriores (que son sistemas intermedios que posibilitan la comunicación), los **dispositivos terminales** son aquellos con los que interactúa el usuario final o que soportan aplicaciones de red:

- Computadoras de escritorio, estaciones de trabajo y laptops.
- Servidores de aplicaciones e información.
- Teléfonos IP, PDAs, equipos de videoconferencia e impresoras de red.
- Periféricos conectados en redes de área de escritorio (DAN) mediante Bluetooth o radio, como mouse, teclados, auriculares y joysticks.

---

## 5. ¿Qué son los Dominios de Colisión y los Dominios de Broadcast?

Ambos conceptos definen **hasta dónde se propaga un problema o un tipo de tráfico** dentro de una red, y son clave para entender por qué se segmenta una LAN con switches y routers.

### Dominio de Colisión (Capa 1 / Capa 2)
- **Definición:** Es el segmento o conjunto de dispositivos de una red que **comparten el mismo medio físico de transmisión**, de modo que si dos o más equipos transmiten al mismo tiempo, sus señales chocan (**colisionan**), se corrompen y deben retransmitirse (usando mecanismos como CSMA/CD en Ethernet compartido).
- **Problema:** Cuantos más dispositivos compartan un mismo dominio de colisión, menor es el ancho de banda efectivo y mayor la cantidad de colisiones y retransmisiones.
- **Cómo afectan los dispositivos:**
  - **Repetidores y Hubs (Capa 1):** **No** dividen el dominio de colisión; lo extienden. Todos los equipos conectados a un hub forman **1 único dominio de colisión**.
  - **Bridges y Switches (Capa 2):** **Sí** dividen los dominios de colisión. En un switch moderno, **cada puerto es su propio dominio de colisión** (microsegmentación).
  - **Routers (Capa 3):** También separan dominios de colisión (cada interfaz del router delimita uno distinto).

### Dominio de Broadcast (Capa 2 / Capa 3)
- **Definición:** Es el conjunto de dispositivos de una red que **reciben una trama de difusión (*broadcast*)** enviada por cualquiera de ellos (por ejemplo, una consulta **ARP** enviada a la dirección MAC \`FF:FF:FF:FF:FF:FF\` o una solicitud DHCP).
- **Problema:** Todo host dentro del mismo dominio de broadcast debe recibir y procesar cada paquete de difusión. Si la red crece demasiado sin segmentarse, el tráfico de difusión puede saturar el ancho de banda y el CPU de los equipos (**tormenta de broadcast**).
- **Cómo afectan los dispositivos:**
  - **Repetidores y Hubs (Capa 1):** Reenvían el broadcast a todos los puertos (**1 único dominio de broadcast**).
  - **Bridges y Switches (Capa 2):** Por defecto **no** bloquean broadcasts: cuando reciben una trama dirigida a \`FF:FF:FF:FF:FF:FF\`, la inundan (*flooding*) por todos los puertos salvo el de origen. Todos los puertos de un switch (sin VLANs) pertenecen al **mismo dominio de broadcast**. *(La única excepción en Capa 2 es configurar **VLANs**, donde cada VLAN crea un dominio de broadcast lógico separado).*
  - **Routers (Capa 3):** **Sí** dividen los dominios de broadcast. Un router **no reenvía** tráfico de broadcast de una red a otra por defecto: **cada interfaz de red del router define un dominio de broadcast independiente**.

> **Regla rápida de parcial:** Un **Hub** mantiene 1 dominio de colisión y 1 de broadcast. Un **Switch** crea 1 dominio de colisión por puerto, pero mantiene 1 solo dominio de broadcast (salvo que haya VLANs). Un **Router** separa ambos: cada interfaz conectada a una red distinta es un dominio de broadcast (y de colisión) independiente.

---

## 📊 Cuadro Resumen de los Dispositivos de Interconexión

| Dispositivo | Capa OSI | Dirección / Criterio | Función Principal | Impacto en Dominios |
| :--- | :--- | :--- | :--- | :--- |
| **Repetidor** | Capa 1 (Física) | Ninguna (Bits) | Regenera y retemporiza señales para ampliar alcance y nodos | No segmenta (1 colisión / 1 broadcast) |
| **Hub** | Capa 1 (Física) | Ninguna (Bits) | Repetidor multipuerto; concentra conexiones enviando todo a todos | No segmenta (1 colisión / 1 broadcast) |
| **Puente (*Bridge*)** | Capa 2 (Enlace) | Física (**MAC**) | Conecta segmentos LAN y filtra tramas según tabla de direcciones | Divide colisión; mismo broadcast |
| **Switch** | Capa 2 (Enlace) | Física (**MAC**) | Puente multipuerto; microsegmentación al puerto destino y VLANs | Divide colisión (1 por puerto); mismo broadcast |
| **Router** | Capa 3 (Red) | Lógica (**IP**) | Enruta paquetes entre redes distintas usando tablas de enrutamiento | **Separa ambos**: colisión y broadcast |
| **Gateway** | Capa 7 (Aplicación) | Protocolos / NAT | Traduce protocolos/arquitecturas dispares y aplica NAT | Conecta sistemas heterogéneos |
| **Módem (DCE)** | Capa 1 (Enlace físico) | Señales / Temporización | Modula/demodula y da sincronismo (*clocking*) al DTE en WAN | Enlace punto a punto |`
  },
  {
    id: "unidad-1-introduccion",
    title: "Unidad 1: Introducción a las Redes y Teoría de la Información",
    date: "16 dic 2026",
    markdown: `# Unidad 1: Introducción a las Redes de Computadoras

## 1. Definición de Red de Computadoras

Según Andrew Tanenbaum, una **red de computadoras** es un **conjunto de computadoras autónomas interconectadas mediante una tecnología que permite intercambiar información**.

- **Autónomas:** Ninguna máquina controla ni puede forzar el encendido, apagado o ejecución de otra; cada una posee su propia CPU, memoria y sistema operativo independiente (a diferencia de un sistema maestro-esclavo).
- **Interconectadas:** Disponen de un medio físico (cobre, fibra óptica) o inalámbrico (radiofrecuencia, microondas) y protocolos en común para intercambiar bits de forma recíproca.
- **Red de Computadoras vs. Sistema Distribuido:** En una *red*, el usuario **sabe** que existen múltiples máquinas (se conecta explícitamente vía \`ssh\`, IP, etc.). En un *sistema distribuido*, una capa de software llamada **middleware** oculta las máquinas individuales y presenta todo como un único sistema unificado.

---

## 2. Objetivos de las Redes

1. **Compartición de recursos:** Poner programas, bases de datos y hardware costoso (impresoras, arreglos de discos) a disposición de cualquier usuario autorizado sin importar su ubicación física.
2. **Alta fiabilidad (tolerancia a fallos):** Ante la caída de un servidor o enlace, las cargas pueden pasar a réplicas operativas, evitando puntos únicos de falla.
3. **Ahorro económico:** Conectar múltiples PCs o servidores estándar ofrece una relación costo/rendimiento muy superior a un gran *mainframe* central.
4. **Medio de comunicación interpersonal:** Correo electrónico, mensajería, videollamadas y trabajo colaborativo a distancia.

---

## 3. Historia y Evolución de las Redes

- **1957 — ARPA:** Tras el lanzamiento del Sputnik, EE. UU. crea la agencia ARPA para impulsar investigación en defensa y telecomunicaciones.
- **1961 — Conmutación de paquetes:** Leonard Kleinrock (MIT) publica la teoría matemática para dividir los datos en pequeños bloques (**paquetes**), superando la ineficiencia de la conmutación de circuitos telefónicos.
- **1965 — Primer enlace:** Lawrence Roberts y Thomas Merrill conectan las computadoras TX-2 (Massachusetts) y Q-32 (California) por línea telefónica a **1.200 bps (1,2 kbps)**.
- **1969 — ARPANET:** Entra en operación la primera red de conmutación de paquetes con **4 nodos**: UCLA, SRI, UCSB y Universidad de Utah.
- **1970 — ALOHANET:** Primera red inalámbrica de paquetes por radio (Universidad de Hawái), base de Ethernet y Wi-Fi.
- **1972 — Correo electrónico:** Ray Tomlinson programa el primer e-mail en red e introduce la \`@\`.
- **1973 — Ethernet y conexión internacional:** Robert Metcalfe y David Boggs diseñan Ethernet (cable compartido y detección de colisiones CSMA/CD). ARPANET se conecta con Londres y Noruega.
- **1974 — TCP/IP:** Vint Cerf y Robert Kahn publican la especificación de TCP para interconectar redes heterogéneas.
- **1982–1983 — Nacimiento de Internet ("Flag Day"):** En 1982 se adopta formalmente el término *Internet* y el **1 de enero de 1983** ARPANET migra obligatoriamente de NCP a **TCP/IP**.
- **1984 — DNS:** Paul Mockapetris diseña el Sistema de Nombres de Dominio (RFC 882/883).
- **1989–1993 — La Web (WWW) y Mosaic:** Tim Berners-Lee crea la World Wide Web en el CERN (HTTP, HTML, URL) y en 1993 Marc Andreessen lanza **Mosaic**, el primer navegador gráfico masivo.
- **2000–Actualidad:** Banda ancha, despliegue de **IPv6**, redes móviles 4G/5G, Cloud Computing e IoT.

---

## 4. Modelo de Comunicación (Claude Shannon, 1948)

Describe los componentes fundamentales del proceso de transmisión:

1. **Fuente de información:** Genera el mensaje original (datos, voz, video).
2. **Transmisor (Codificador):** Convierte el mensaje en una señal electromagnética apta para viajar por el medio.
3. **Canal de transmisión:** Medio físico (cobre, fibra óptica, aire/vacío) que transporta la señal.
4. **Fuente de ruido:** Perturbaciones inevitables (ruido térmico, interferencias, atenuación) que deforman la señal.
5. **Receptor (Decodificador):** Captura la señal distorsionada, la filtra y reconstruye el mensaje original.
6. **Destino:** Usuario o dispositivo final al que va dirigido el mensaje.

---

## 5. Modelos para la Comunicación

Mientras el *modelo de comunicación* describe el fenómeno físico/lógico de transmitir una señal, los **modelos para la comunicación** definen cómo se organizan las reglas entre computadoras:

- **Según el rol de los equipos:**
  - **Cliente–Servidor:** El cliente envía una solicitud y el servidor responde con el recurso.
  - **Peer-to-Peer (P2P):** Todos los nodos tienen jerarquía equivalente y actúan como clientes y servidores a la vez.
- **Según la arquitectura en capas:**
  - **Modelo OSI (7 capas):** Marco teórico de referencia (Física, Enlace, Red, Transporte, Sesión, Presentación, Aplicación).
  - **Modelo TCP/IP (4 o 5 capas):** Modelo práctico sobre el que funciona Internet (Acceso a la Red, Internet, Transporte, Aplicación).

---

## 6. Teoría de la Información: Teoremas de Nyquist y Shannon

- **Teorema de Nyquist (canal ideal sin ruido):**
  Para un canal de ancho de banda \`B\` (en Hz) y \`M\` niveles discretos de señalización:
  \`\`\`
  C = 2 · B · log₂(M)   [bps]
  \`\`\`
- **Teorema de Shannon–Hartley (canal real con ruido):**
  En presencia de ruido, con relación señal/ruido lineal \`S/N\`:
  \`\`\`
  C = B · log₂(1 + S/N)   [bps]
  \`\`\`
- **Conversión de dB a lineal:**
  \`\`\`
  SNR_dB = 10 · log₁₀(S/N)   ⟹   S/N = 10^(SNR_dB / 10)
  \`\`\`

### Ejercicios Resueltos de Práctica

**Ejercicio 1 (Nyquist):** Canal ideal de \`B = 4 kHz\` (\`4.000 Hz\`).
- Con \`M = 2\` niveles: \`C = 2 · 4.000 · log₂(2) = 8.000 · 1 = 8 kbps\`.
- Con \`M = 8\` niveles: \`C = 2 · 4.000 · log₂(8) = 8.000 · 3 = 24 kbps\`.

**Ejercicio 2 (Shannon):** Línea telefónica con \`B = 3.000 Hz\` y \`SNR = 30 dB\`.
1. Pasar a lineal: \`S/N = 10^(30/10) = 1.000\`.
2. Aplicar Shannon: \`C = 3.000 · log₂(1 + 1.000) ≈ 3.000 · 9,9672 ≈ 29,9 kbps\`.

**Ejercicio 3 (Combinado Shannon + Nyquist):** Canal de \`B = 1 MHz\` (\`10⁶ Hz\`) y \`SNR = 20 dB\`.
1. Límite de Shannon: \`S/N = 10^(20/10) = 100\`, entonces \`C = 10⁶ · log₂(101) ≈ 6,66 Mbps\`.
2. Niveles \`M\` por Nyquist sin superar Shannon: \`2 · 10⁶ · log₂(M) ≤ 6,66 · 10⁶\` → \`log₂(M) ≤ 3,33\` → \`M ≤ 10,05\`.
   Usando una potencia de 2, el máximo válido es **\`M = 8\` niveles** (\`C = 6 Mbps ≤ 6,66 Mbps\`).

**Ejercicio 4 (Despejar SNR):** Para transmitir \`C = 10 Mbps\` en \`B = 2 MHz\`:
1. \`10·10⁶ = 2·10⁶ · log₂(1 + S/N)\` → \`5 = log₂(1 + S/N)\` → \`1 + S/N = 32\` → \`S/N = 31\`.
2. En dB: \`SNR_dB = 10 · log₁₀(31) ≈ 14,91 dB\`.`
  },
  {
    id: "unidad-2-redes",
    title: "Unidad 2: Redes de Computadoras, Topologías, Medios y Conmutación",
    date: "16 dic 2026",
    markdown: `# Unidad 2: Redes de Computadoras

## 1. Clasificación según Cobertura Geográfica

| Tipo | Nombre completo | Alcance típico | Características y ejemplos |
| :--- | :--- | :--- | :--- |
| **DAN** | *Desk Area Network* | < 1–2 m | Periféricos conectados directo a la PC (USB, Thunderbolt, Bluetooth). |
| **PAN** | *Personal Area Network* | 1–10 m | Dispositivos personales cercanos (Bluetooth, Zigbee, NFC). |
| **LAN** | *Local Area Network* | 10 m a 1 km | Oficina, casa o edificio. Administración privada, alta velocidad (100 Mbps–10 Gbps) y muy baja tasa de error (Ethernet, Wi-Fi). |
| **CAN** *(CAM)* | *Campus Area Network* | 1 km a 5 km | Interconecta varias LANs dentro de un predio acotado (universidad, fábrica) mediante fibra óptica propia. |
| **MAN** | *Metropolitan Area Network* | 5 km a 50 km | Cubre una ciudad (redes CATV/DOCSIS, Metro-Ethernet). |
| **WAN** | *Wide Area Network* | > 50 km (global) | Conecta LANs y MANs distantes mediante una **subred de comunicación** (enlaces de operadoras + routers *store-and-forward*). |

---

## 2. Topologías de Red: Físicas y Lógicas

- **Topología Física:** Disposición geométrica real de cables, nodos y equipos de interconexión.
- **Topología Lógica:** Forma en que viajan las señales y acceden las estaciones al medio. *(Ejemplo: una estrella física con Hub tiene topología lógica de bus compartido).*

### Catálogo de Topologías Físicas
1. **Bus:** Todos los nodos comparten un único cable troncal con **terminadores de 50 Ω** en los extremos. Barata, pero un corte en el troncal tira toda la red. *(Lógica: broadcast).*
2. **Anillo (*Ring*) y Doble Anillo (FDDI):** Circuito cerrado unidireccional con paso de testigo (*Token Ring*) para evitar colisiones. En FDDI el segundo anillo actúa como respaldo ante cortes.
3. **Estrella:** Enlaces dedicados hacia un dispositivo central:
   - Con **Hub** (Capa 1): topología lógica de bus compartido (colisiones).
   - Con **Switch** (Capa 2): topología lógica punto a punto dedicada (sin colisiones en *full-duplex*).
   - Si cae un cable individual solo afecta a ese host; el punto único de fallo es el nodo central.
4. **Jerárquica / Árbol (Estrella extendida):** Estructura escalonada en capas de **Núcleo (*Core*) → Distribución → Acceso**.
5. **Malla (*Mesh*):**
   - **Completa:** Cada nodo se conecta con todos los demás: \`E = N · (N - 1) / 2\` enlaces. Máxima redundancia, costo muy alto (solo núcleos WAN/Data Centers).
   - **Parcial:** Enlaces redundantes solo entre los nodos críticos.
6. **Irregular:** Sin patrón geométrico fijo; responde a la geografía, tráfico y costos reales (típica de grandes WANs e Internet).

---

## 3. Medios de Transmisión

### A. Medios Guiados
- **Par Trenzado (Cobre):** Pares de hilos trenzados en hélice para cancelar interferencia electromagnética (EMI) y reducir diafonía (*crosstalk*).
  - Blindajes: **U/UTP** (sin blindaje), **F/UTP** (pantalla global), **S/FTP** (blindaje por par + malla global).
  - Categorías habituales: Cat 5e (1 Gbps), Cat 6 (1 Gbps a 100 m / 10 Gbps ≤ 55 m), Cat 6A (10 Gbps a 100 m).
- **Cable Coaxial:** Conductor central, dieléctrico, malla metálica y cubierta.
  - **50 Ω (Banda base):** Pulsos digitales puros (Ethernet antiguo 10Base5/10Base2).
  - **75 Ω (Banda ancha):** Señal analógica modulada (TV por cable / DOCSIS).
- **Fibra Óptica:** Guía pulsos de luz en un núcleo de sílice mediante **reflexión interna total** (\`n₁ > n₂\`).
  - **Monomodo (SMF):** Núcleo fino (8–10 μm), usa láser, sin dispersión modal, alcanza decenas de km (troncales WAN y entre edificios).
  - **Multimodo (MMF):** Núcleo más ancho (50 o 62,5 μm), usa LED/VCSEL, sufre dispersión modal, alcance de cientos de metros (LAN/Data Center).
  - *Ventajas:* Gran ancho de banda, bajísima atenuación, inmunidad total a EMI y **aislamiento galvánico**.

### B. Medios No Guiados
- **Radiofrecuencia omnidireccional:** Wi-Fi, Bluetooth. Atraviesa obstáculos, más sensible a interferencias.
- **Microondas terrestres:** Enlaces direccionales (1–300 GHz) con antenas parabólicas. Requieren **línea de vista (LOS)** (~50–80 km entre torres por curvatura terrestre) y sufren *rain fade* a > 10 GHz.
- **Satelital:** Repetidores espaciales (*transpondedores*) en órbitas **GEO** (35.786 km, cobertura fija, alta latencia ~250 ms), **MEO** y **LEO** (< 2.000 km, baja latencia).
- **Infrarrojo:** Corto alcance, direccional, no atraviesa paredes.

---

## 4. Técnicas de Conmutación

| Técnica | Funcionamiento | Ventajas / Desventajas |
| :--- | :--- | :--- |
| **Conmutación de circuitos** | Reserva un camino físico/lógico dedicado de extremo a extremo antes de transmitir (ej. telefonía PSTN). | Retardo constante y ancho de banda garantizado; desperdicia capacidad en silencios. |
| **Conmutación de paquetes** | Divide los datos en paquetes con cabecera. Los routers aplican **store-and-forward** compartiendo enlaces. | Aprovechamiento estadístico del canal y tolerancia a fallos; retardo variable (*jitter*). |
| **Frame Relay** | Circuitos virtuales en Capa 2 con **tramas de longitud variable**. Elimina control de errores/flujo nodo a nodo. | Mucho más veloz y con menor latencia que X.25; descarta tramas corruptas y delega recuperación a los extremos. |
| **ATM** | Conmutación rápida orientada a conexión con **celdas fijas de 53 bytes** (5 B cabecera + 48 B datos). | Diseñado para QoS (voz, video y datos juntos) con conmutación por hardware y retardo predecible. |`
  },
  {
    id: "unidad-3-comunicaciones",
    title: "Unidad 3: Comunicaciones, Modelos de Capas, Sockets y Dispositivos",
    date: "16 dic 2026",
    markdown: `# Unidad 3: Comunicaciones

## 1. Tipos de Comunicaciones

### Según el sentido del flujo
- **Simplex:** Unidireccional (radio FM, TV).
- **Half-Duplex:** Bidireccional, de a uno por vez (*walkie-talkie*, Ethernet con hub).
- **Full-Duplex:** Bidireccional simultáneo (llamada telefónica, Ethernet con switch).

### Según los participantes
- **Punto-a-Punto (*Unicast*):** 1 emisor → 1 receptor específico.
- **Comunicaciones Grupales:**
  - **Broadcast (1 a todos):** Llega a todos los nodos de la subred local (ej. ARP).
  - **Multicast (1 a muchos):** Se replica únicamente hacia un grupo suscrito (ej. IPTV, OSPF).
  - **Anycast (1 al más cercano):** Varios servidores comparten IP y la red entrega al más próximo (ej. DNS raíz, CDNs).

---

## 2. Transmisión en Arquitectura en Niveles y Protocolos

- **Protocolo de Comunicación:** Conjunto de reglas que define **sintaxis** (formato/estructura), **semántica** (significado y acciones) y **temporización** (cuándo y a qué velocidad transmitir).
- **Arquitectura en Capas:** Divide el problema de red en niveles modulares que ofrecen servicios mediante **interfaces**, **SAPs** (Puntos de Acceso al Servicio) y **primitivas** (*solicitud, indicación, respuesta, confirmación*).
- **Comunicación Horizontal vs. Vertical:** La capa \`N\` dialoga lógicamente con su par \`N\` en el destino, pero los datos descienden físicamente por todas las capas del emisor y suben en el receptor.
- **Encapsulamiento y PDUs:** Al bajar, cada capa agrega su cabecera (**PCI**) a los datos superiores (**SDU**):
  - Aplicación: **Mensaje / Datos**
  - Transporte: **Segmento** (TCP) / **Datagrama** (UDP)
  - Red: **Paquete / Datagrama IP**
  - Enlace: **Trama** (agrega cabecera y cola)
  - Física: **Bits**

---

## 3. Modelos Estándar: ISO/OSI vs. TCP/IP

| Capa TCP/IP | Equivalente OSI | Función principal |
| :--- | :--- | :--- |
| **Aplicación** | Aplicación (7), Presentación (6), Sesión (5) | Servicios de usuario (HTTP, DNS, SMTP, SSH), formato de datos, cifrado y control de diálogo. |
| **Transporte** | Transporte (4) | Comunicación proceso-a-proceso (puertos), segmentación, confiabilidad (**TCP**) o velocidad sin conexión (**UDP**). |
| **Internet** | Red (3) | Direccionamiento lógico (**IP**) y enrutamiento de paquetes entre redes distintas. |
| **Acceso a la Red** | Enlace de Datos (2) + Física (1) | Tramas, direcciones **MAC**, acceso al medio (Ethernet, Wi-Fi) y transmisión de bits/señales. |

---

## 4. ¿Dónde entran los Sockets?

Los **sockets** se ubican exactamente en la **interfaz entre la Capa de Aplicación y la Capa de Transporte**.

- No son una capa ni un protocolo que viaje por el cable: son la **API del sistema operativo** que conecta a una aplicación con TCP o UDP.
- **Materializan las primitivas:** Llamadas como \`socket()\`, \`bind()\`, \`listen()\`, \`accept()\`, \`connect()\`, \`send()\`, \`recv()\` y \`close()\`.
- **Representan el TSAP:** Se identifican con el par **\`(Dirección IP, Puerto)\`**, permitiendo multiplexar y demultiplexar múltiples aplicaciones en un mismo host.
- **Tipos:** \`SOCK_STREAM\` (usa **TCP**, flujo confiable orientado a conexión) y \`SOCK_DGRAM\` (usa **UDP**, datagramas sin conexión).

---

## 5. Dispositivos de Interconexión

| Dispositivo | Capa OSI | Qué analiza | Función y efecto en dominios |
| :--- | :--- | :--- | :--- |
| **Repetidor / Hub** | Capa 1 (Física) | Bits / Señales | Regeneran señales y reenvían todo a todos los puertos. **1 dominio de colisión y 1 de broadcast**. |
| **Bridge / Switch** | Capa 2 (Enlace) | Tramas / **MAC** | Filtran/conmutan hacia el puerto destino. **Separan dominios de colisión** (1 por puerto en switch), pero mantienen **1 dominio de broadcast** (salvo VLANs). |
| **Router** | Capa 3 (Red) | Paquetes / **IP** | Enruta entre redes distintas. **Separa dominios de colisión y dominios de broadcast**. |
| **Gateway** | Capa 7 (Aplicación) | Datos de app | Traduce protocolos/arquitecturas incompatibles entre sistemas distintos. |`
  },
  {
    id: "unidad-4-internet",
    title: "Unidad 4: Internet, Direccionamiento IP, DNS y Aplicaciones",
    date: "16 dic 2026",
    markdown: `# Unidad 4: Internet

## 1. Definición, Motivaciones, Servicio Universal e Internetworking

- **Internet:** "Red de redes" pública y global que interconecta millones de redes autónomas bajo la familia de protocolos **TCP/IP**.
- **Motivaciones:** Conectar redes heterogéneas, lograr **tolerancia a fallos** ante caídas de enlaces/nodos y compartir recursos e información a escala global.
- **Servicio Universal:** Principio por el cual cualquier host conectado a Internet puede comunicarse con cualquier otro de forma uniforme, sin importar el hardware o medio físico subyacente.
- **Internetworking:** Técnica para unir redes físicamente distintas (Ethernet, Wi-Fi, fibra WAN) mediante **routers** y un protocolo común (**IP**) que oculta las diferencias de las capas inferiores.

---

## 2. Direccionamiento de Internet (IPv4 e IPv6)

### Estructura y tipos en IPv4 (32 bits)
- **Jerarquía:** Toda dirección IP se divide mediante su máscara en **Porción de Red (Prefijo)** + **Porción de Host**.
- **Públicas vs. Privadas (RFC 1918):** Las públicas son únicas y enrutables globalmente. Las privadas (\`10.0.0.0/8\`, \`172.16.0.0/12\`, \`192.168.0.0/16\`) son internas y salen a Internet mediante **NAT**.
- **Direcciones especiales:**
  - \`127.0.0.1\` (*Loopback*): Apunta al propio equipo.
  - \`0.0.0.0\`: Dirección no especificada / ruta por defecto.
  - \`255.255.255.255\`: Broadcast limitado en la red local.
  - \`169.254.0.0/16\`: APIPA (autoconfiguración ante fallo de DHCP).
  - **Dirección de Red** (bits de host en \`0\`) y **Broadcast de subred** (bits de host en \`1\`): reservadas, no se asignan a hosts.

### Con Clase (Classful) vs. Sin Clases (CIDR) y Subnetting
- **Con clase (histórico):** Rangos rígidos (**Clase A** \`/8\`, **Clase B** \`/16\`, **Clase C** \`/24\`, **Clase D** multicast, **Clase E** experimental). Desperdiciaba enormes bloques de IPs.
- **Sin clases (CIDR):** Elimina las clases fijas usando prefijos \`/n\` de longitud arbitraria (ej. \`192.168.10.0/26\`), optimizando el uso de IPs y permitiendo resumir rutas.
- **Subnetting:** Consiste en **tomar bits prestados de la porción de host** para dividir una red grande en subredes más pequeñas (máscara fija **FLSM** o variable **VLSM**). Mejora seguridad, orden y reduce el tráfico broadcast.

### Direccionamiento IPv6 (128 bits)
- Creado por el agotamiento de IPv4 (~4.300 millones de IPs).
- **128 bits** escritos en 8 grupos hexadecimales separados por \`:\` (ej. \`2001:db8::1\`).
- Cabecera simplificada para mayor velocidad en routers, sin NAT, sin broadcast (usa **multicast** y **anycast**), autoconfiguración **SLAAC** e **IPsec** integrado.

---

## 3. Modelo Cliente/Servidor y DNS

- **Modelo Cliente/Servidor:** Un **servidor** siempre activo espera peticiones en una IP y puerto conocidos; un **cliente** inicia la comunicación solicitando un servicio.
- **Nombres y Dominios:** Jerarquía legible leída de derecha a izquierda (ej. \`campus.unsl.edu.ar\`: TLD \`.ar\`, segundo nivel \`.edu\`, dominio \`unsl\`, host \`campus\`).
- **DNS (*Domain Name System*):** Base de datos distribuida y jerárquica (Servidores Raíz → TLD → Autoritativos) que traduce nombres a IPs (registros \`A\`, \`AAAA\`, \`MX\`, \`CNAME\`).
  - La resolución combina consultas **recursivas** (cliente → resolver local) e **iterativas** (resolver → jerarquía DNS).

---

## 4. Aplicaciones de Red, NOS y Modelo de la Web

- **Aplicaciones específicas:**
  - **Correo Electrónico:** **SMTP** (envío) e **IMAP / POP3** (lectura/descarga).
  - **Web:** **Servidores Web** (Apache, Nginx) responden peticiones **HTTP/HTTPS**; los **Navegadores** solicitan y renderizan HTML/CSS/JS.
  - **Transferencia de archivos:** **FTP / SFTP**.
  - **Acceso remoto:** **SSH** (cifrado, reemplazó al inseguro **Telnet**).
- **Sistemas Operativos de Red (NOS):** Sistemas diseñados para administrar usuarios, permisos y recursos compartidos en red (Windows Server, Linux Server, o NOS de equipos de red como Cisco IOS).
- **Modelo Computacional de la Web y Computación Orientada a Red:**
  - La Web opera bajo petición–respuesta **sin estado (*stateless*)** sobre HTTP con recursos identificados por **URL**.
  - La **Computación Orientada a Red** traslada el procesamiento y almacenamiento desde la PC aislada hacia servicios distribuidos en la red: **Cloud Computing** (IaaS, PaaS, SaaS), **microservicios** y **APIs**.`
  },
  {
    id: "unidad-5-routing",
    title: "Unidad 5: Routing, Algoritmos, Sistemas Autónomos y Protocolos",
    date: "16 dic 2026",
    markdown: `# Unidad 5: Routing

## 1. Características, Funcionalidades y Estrategias

Dentro de un router coexisten dos funciones clave:
- **Enrutamiento (*Routing* — plano de control):** Construir y actualizar la tabla de enrutamiento eligiendo los mejores caminos.
- **Reenvío (*Forwarding* — plano de datos):** Recibir un paquete, buscar su IP destino en la tabla aplicando la regla del **Prefijo Más Largo (*Longest Prefix Match*)** y sacarlo por la interfaz correspondiente.

### Estrategias de Enrutamiento
- **Estático (no adaptativo):** Rutas cargadas manualmente por el administrador. Sin overhead de CPU/red y predecible, pero no se adapta a fallas y no escala.
- **Dinámico (adaptativo):** Los routers intercambian información mediante protocolos y recalculan rutas automáticamente ante cambios o caídas.

---

## 2. Algoritmos de Enrutamiento, Métricas y Jerarquía

### Algoritmos principales
1. **Vector Distancia (Bellman-Ford):** Cada router conoce la distancia a sus vecinos directos y envía su tabla completa periódicamente **solo a sus vecinos**. Sufre convergencia lenta y bucles (**cuenta al infinito**), mitigados con *Split Horizon* y *Route Poisoning*.
2. **Estado de Enlace (Dijkstra / SPF):** Cada router inunda (*flooding*) el estado de sus enlaces (LSA) a toda la red/área. Todos arman el mismo mapa completo (LSDB) y ejecutan **Dijkstra** para hallar los caminos más cortos. Convergencia rápida y sin bucles.

### Métricas y Enrutamiento Jerárquico
- **Métricas:** Criterios numéricos para elegir la mejor ruta: **saltos (*hop count*)**, **ancho de banda**, **retardo (*delay*)**, **carga**, **confiabilidad** y **costo**.
- **Enrutamiento jerárquico:** Divide redes grandes en regiones, áreas o Sistemas Autónomos para evitar tablas gigantescas y aislar el impacto de cambios locales.

---

## 3. Sistemas Autónomos (AS)

Un **Sistema Autónomo (AS)** es un conjunto de redes IP y routers bajo una **única administración técnica y política de enrutamiento común** (ej. un ISP o una universidad), identificado por un número único (**ASN**).
- **IGP (*Interior Gateway Protocol*):** Enrutamiento **dentro** de un mismo AS.
- **EGP (*Exterior Gateway Protocol*):** Enrutamiento **entre** distintos AS.

---

## 4. Protocolos de Enrutamiento Interno (IGP)

| Protocolo | Tipo / Algoritmo | Métrica | Características |
| :--- | :--- | :--- | :--- |
| **RIP** | Vector Distancia (Bellman-Ford) | **Saltos** (máx. 15; 16 = inalcanzable) | Envía tablas cada 30 s. Simple, convergencia lenta, solo para redes chicas (RIPv2 soporta CIDR/VLSM). |
| **OSPF** | Estado de Enlace (Dijkstra / SPF) | **Costo** (basado en ancho de banda) | Estándar abierto empresarial/ISP. Convergencia rápida, soporta CIDR/VLSM y **jerarquía de áreas** conectadas al **Área 0 (Backbone)**. |
| **EIGRP** | Híbrido / Vector Distancia avanzado (**DUAL**) | **Métrica compuesta** (ancho de banda + retardo; opcional carga/confiabilidad) | Creado por Cisco (RFC 7868). Convergencia casi instantánea con rutas de respaldo libres de bucles (*Feasible Successors*). |

---

## 5. Protocolo de Enrutamiento de Frontera: BGP

- **BGP-4 (*Border Gateway Protocol*):** Es el único protocolo EGP que interconecta los Sistemas Autónomos en Internet. Opera sobre **TCP (puerto 179)**.
- **Algoritmo (*Path Vector*):** Cada ruta transporta la lista completa de ASN atravesados (\`AS_PATH\`). Si un router detecta su propio ASN en la lista, descarta el anuncio para evitar bucles entre AS.
- **Enrutamiento por políticas:** A diferencia de los IGP (que buscan el menor costo técnico), BGP decide rutas según **acuerdos comerciales y políticas** (*peering*, *transit*) usando atributos como \`AS_PATH\`, \`LOCAL_PREF\` y \`MED\`.`
  },
  {
    id: "unidad-6-seguridad",
    title: "Unidad 6: Seguridad en Redes, Criptografía y Protocolos Seguros",
    date: "16 dic 2026",
    markdown: `# Unidad 6: Seguridad en Redes

## 1. Importancia, Pilares y Riesgos

- **Por qué importa:** Las redes tempranas asumían confianza entre nodos. Hoy protegen operaciones críticas financieras, gubernamentales y personales.
- **Tríada CIA + No Repudio:**
  1. **Confidencialidad:** Solo los autorizados leen los datos.
  2. **Integridad:** Los datos no se alteran ni falsifican en tránsito.
  3. **Disponibilidad:** El servicio está accesible cuando se lo necesita.
  4. **Autenticidad / No repudio:** El emisor es quien dice ser y no puede negar haber enviado el mensaje.

---

## 2. Tipos de Ataques

- **Ataques Pasivos** *(observan sin alterar; difíciles de detectar, se previenen con cifrado)*:
  - **Sniffing / Intercepción:** Capturar tráfico en tránsito para leer datos sin cifrar.
  - **Análisis de tráfico:** Observar patrones de quién se comunica con quién, cuándo y cuánto.
- **Ataques Activos** *(alteran datos, suplantan identidades o tiran servicios)*:
  - **Suplantación (*Spoofing*):** Hacerse pasar por otra IP, MAC o usuario.
  - **Modificación y Repetición (*Replay*):** Alterar paquetes o reenviar capturas válidas.
  - **Hombre en el Medio (*MitM*):** Interceptar y manipular la comunicación entre dos partes en secreto.
  - **Denegación de Servicio (DoS / DDoS):** Saturar un servicio o enlace para dejarlo inaccesible.

---

## 3. Mecanismos de Defensa: Proxy, Firewall y DMZ

- **Firewall (Cortafuegos):** Filtra tráfico según reglas de seguridad:
  - *Stateless (sin estado):* Evalúa cada paquete aislado por IP/puerto/protocolo (ACLs).
  - *Stateful (con estado):* Sigue la tabla de sesiones activas y valida respuestas legítimas.
  - *Proxy / Pasarela de Aplicación (Capa 7):* Se interpone entre cliente y servidor, inspecciona contenido real (HTTP, etc.), oculta la IP interna y permite cacheo/filtrado fino.
- **DMZ (Zona Desmilitarizada):** Subred intermedia aislada donde se alojan servidores públicos (web, correo) sin dar acceso directo a la red interna (LAN).
- **Otros mecanismos:** **IDS/IPS** (detección/prevención de intrusiones) y **VPN** (túneles cifrados).

---

## 4. Principios de la Criptografía

- **Criptografía Simétrica (Clave Secreta):** Misma clave para cifrar y descifrar (ej. **AES**, ChaCha20). Muy rápida para grandes volúmenes; su desafío es distribuir la clave de forma segura.
- **Criptografía Asimétrica (Clave Pública y Privada):** Par de claves vinculadas (ej. **RSA**, ECC). Lo cifrado con la pública solo se descifra con la privada. Más lenta; se combina con simétrica en **esquemas híbridos** (TLS).

### Ejemplo Numérico de RSA
1. Primos secretos: \`p = 3\`, \`q = 11\` → \`n = 33\` y \`φ(n) = (3 - 1)(11 - 1) = 20\`.
2. Exponente público coprimo con 20: \`e = 3\`.
3. Exponente privado \`d\` tal que \`3 · d ≡ 1 (mod 20)\` → \`d = 7\` (\`3 · 7 = 21 = 1·20 + 1\`).
4. **Clave Pública:** \`(3, 33)\` | **Clave Privada:** \`(7, 33)\`.
5. Cifrar \`m = 2\`: \`c = 2³ mod 33 = 8\`.
6. Descifrar \`c = 8\`: \`m = 8⁷ mod 33 = 2.097.152 mod 33 = 2\`.

---

## 5. Integridad, Autenticación, PKI y Control de Acceso

- **Integridad:** **Funciones Hash** (ej. **SHA-256**) generan una huella única irreversible. **HMAC** combina hash + clave secreta compartida.
- **Autenticación y No Repudio:** **Firma Digital** (el emisor firma el hash del mensaje con su **clave privada**; cualquiera lo verifica con su **clave pública**).
- **Distribución de Claves y Certificados:**
  - **Diffie–Hellman (DH / ECDHE):** Permite acordar una clave simétrica secreta sobre un canal público.
  - **Certificados X.509 y PKI:** Una **Autoridad Certificante (CA)** confiable firma un certificado que vincula un dominio/entidad con su clave pública real.
- **Control de Acceso (AAA):** **Autenticación** (quién sos), **Autorización** (qué podés hacer — RBAC, ACLs, mínimo privilegio) y **Auditoría** (logs).

---

## 6. TLS / HTTPS Handshake (Resumen Integrador)

1. **Client Hello:** Cliente envía versiones TLS, *Cipher Suites* y aleatorio \`R_c\`.
2. **Server Hello:** Servidor responde con su elección, aleatorio \`R_s\`, **Certificado X.509** y parámetros ECDHE.
3. **Verificación y Acuerdo:** El cliente valida el certificado contra la **CA** y ambos derivan una clave simétrica efímera mediante **ECDHE** (*Perfect Forward Secrecy*).
4. **Tráfico Cifrado:** Envían \`Finished\` y todo HTTP viaja cifrado con **AES-GCM** (confidencialidad + integridad) sobre el puerto **443 TCP**.`
  }
];
