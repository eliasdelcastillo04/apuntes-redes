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
  }
];
