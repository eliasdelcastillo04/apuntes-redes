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
  }
];
