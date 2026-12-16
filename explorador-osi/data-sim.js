window.OSI_SIM_DATA = {
  scenario: {
    title: "Host Origen → Switch L2 → Router L3 → Host Destino (HTTP GET /index.html)",
    description:
      "Escenario integrador de examen final: el Host Origen (192.168.1.10/24, MAC AA:AA:AA:00:00:01) envía una petición HTTP GET /index.html al Host Destino (10.0.0.50/24, MAC DD:DD:DD:00:00:50). La trama atraviesa un Switch Capa 2 que solo aprende MAC, microsegmenta y conmuta sin modificar cabeceras, y un Router Capa 3 que desencapsula L2, aplica Longest Prefix Match, decrementa TTL, recalcula el checksum IPv4, resuelve ARP en la red destino y re-encapsula en una nueva trama Ethernet con nuevas MAC y nuevo FCS. Se recorren las 7 capas OSI en ambos hosts y las 12 etapas completas del PDU.",
    nodes: [
      {
        id: "hostA",
        label: "Host Origen",
        role: "Sistema Final",
        ip: "192.168.1.10/24",
        mac: "AA:AA:AA:00:00:01",
        maxLayer: 7
      },
      {
        id: "switch1",
        label: "Switch L2",
        role: "Conmutador Capa 2",
        ip: "— (No usa IP)",
        mac: "Tabla CAM",
        maxLayer: 2
      },
      {
        id: "router1",
        label: "Router L3",
        role: "Enrutador Capa 3",
        ip: "G0/0: 192.168.1.1 | G0/1: 10.0.0.1",
        mac: "G0/0: BB:01 | G0/1: CC:01",
        maxLayer: 3
      },
      {
        id: "hostB",
        label: "Host Destino",
        role: "Servidor Web",
        ip: "10.0.0.50/24",
        mac: "DD:DD:DD:00:00:50",
        maxLayer: 7
      }
    ]
  },

  osiLayers: [
    { num: 7, name: "Aplicación", pdu: "Datos", color: "#a855f7" },
    { num: 6, name: "Presentación", pdu: "Datos", color: "#c084fc" },
    { num: 5, name: "Sesión", pdu: "Datos", color: "#818cf8" },
    { num: 4, name: "Transporte", pdu: "Segmento", color: "#10b981" },
    { num: 3, name: "Red", pdu: "Paquete", color: "#3b82f6" },
    { num: 2, name: "Enlace de Datos", pdu: "Trama", color: "#f59e0b" },
    { num: 1, name: "Física", pdu: "Bits", color: "#ef4444" }
  ],

  steps: [
    {
      id: 1,
      shortTitle: "HostA · L7–L5: Datos HTTP",
      title: "Host Origen (Capas 7, 6 y 5): la aplicación genera los Datos HTTP",
      activeNode: "hostA",
      activeLayers: [7, 6, 5],
      direction: "down",
      transitEdge: null,
      pduName: "Datos",
      commScope: "Vertical (SAP/PU) · Extremo a Extremo (L7–L5)",
      narrative:
        "En el Host Origen, la aplicación web (cliente HTTP) construye la petición GET /index.html HTTP/1.1 con el encabezado Host: 10.0.0.50. La Capa 7 (Aplicación) define el servicio y la semántica del mensaje; la Capa 6 (Presentación) asegura que el texto viaje en una representación acordada (ASCII/UTF-8) y la Capa 5 (Sesión) administra el diálogo con el servidor. El resultado es una PDU de Datos de 45 bytes que desciende por la pila hacia la Capa 4, donde se le agregará el control de transporte. Hasta aquí no existe dirección IP ni MAC: solo datos de aplicación listos para ser segmentados.",
      deviceStateTitle: "Host Origen · Capas 7–5",
      deviceStateRows: [
        { k: "Aplicación (L7)", v: "Cliente HTTP solicita GET /index.html a 10.0.0.50:80" },
        { k: "Presentación (L6)", v: "Codificación de texto ASCII/UTF-8 y formato de cabeceras HTTP" },
        { k: "Sesión (L5)", v: "Diálogo cliente-servidor asociado a la conexión TCP ya establecida" },
        { k: "PDU generada", v: "Datos HTTP · 45 bytes" },
        { k: "Siguiente capa", v: "L4 Transporte (segmentación y puertos/TSAP)" }
      ],
      pduSegments: [
        {
          layer: 7,
          label: "Datos de aplicación (HTTP)",
          bytes: 45,
          role: "payload",
          changed: false,
          fields: [
            { name: "PDU L7", value: "Mensaje HTTP", note: "Solicitud generada por la aplicación; L6 presenta y L5 mantiene la sesión" },
            { name: "Método", value: "GET", note: "Pide la representación del recurso" },
            { name: "Recurso", value: "/index.html", note: "Página solicitada al servidor web" },
            { name: "Versión", value: "HTTP/1.1", note: "Protocolo de aplicación sobre TCP/80" },
            { name: "Host", value: "10.0.0.50", note: "Encabezado Host de la petición" },
            { name: "Tamaño", value: "45 bytes", note: "GET /index.html HTTP/1.1 + Host: 10.0.0.50 + CRLF finales" }
          ]
        }
      ],
      flowRow: {
        no: 1,
        stage: "HostA L7–L5",
        macPair: "—",
        ipPair: "192.168.1.10 → 10.0.0.50",
        pdu: "Datos (HTTP)",
        info: "GET /index.html · 45 B",
        bytes: 45
      }
    },

    {
      id: 2,
      shortTitle: "HostA · L4: Segmento TCP",
      title: "Host Origen (Capa 4): encapsula los Datos en un Segmento TCP con puertos (TSAP)",
      activeNode: "hostA",
      activeLayers: [4],
      direction: "down",
      transitEdge: null,
      pduName: "Segmento",
      commScope: "Vertical (TSAP) · Extremo a Extremo (L4)",
      narrative:
        "La Capa 4 (Transporte) del Host Origen agrega una cabecera TCP de 20 bytes a los 45 bytes de Datos HTTP, formando un Segmento de 65 bytes. Los puertos actúan como TSAP (Transport Service Access Point): el puerto efímero de origen 49152 identifica el socket del cliente y el puerto destino 80 identifica el servicio HTTP del servidor. Se asume el three-way handshake ya completado, por lo que este segmento viaja con flags PSH+ACK y número de secuencia 1. El checksum TCP se calcula con una pseudo-cabecera IPv4 (IP origen, IP destino, protocolo 6 y longitud TCP) para que el extremo receptor detecte cualquier corrupción de extremo a extremo. Los números de secuencia y acuse permiten reordenar y reensamblar los datos en el destino.",
      deviceStateTitle: "Host Origen · Capa 4 y sockets",
      deviceStateRows: [
        { k: "TSAP origen", v: "49152 (puerto efímero del cliente HTTP)" },
        { k: "TSAP destino", v: "80 (servicio HTTP en escucha)" },
        { k: "Servicio", v: "TCP (orientado a conexión, confiable)" },
        { k: "Conexión", v: "192.168.1.10:49152 ↔ 10.0.0.50:80 [ESTABLISHED]" },
        { k: "Segmento", v: "Cabecera TCP 20 B + Datos HTTP 45 B = 65 B" },
        { k: "Siguiente capa", v: "L3 Red (direccionamiento lógico IPv4)" }
      ],
      pduSegments: [
        {
          layer: 4,
          label: "Cabecera TCP",
          bytes: 20,
          role: "header",
          changed: false,
          fields: [
            { name: "Puerto origen (TSAP)", value: "49152", note: "Puerto efímero asignado por el sistema operativo del Host Origen", example: true },
            { name: "Puerto destino (TSAP)", value: "80", note: "Servicio HTTP del Host Destino" },
            { name: "Número de secuencia", value: "1", note: "Primer byte de datos tras el three-way handshake ya establecido", example: true },
            { name: "Número de acuse", value: "1", note: "Confirma el SYN-ACK del servidor", example: true },
            { name: "Flags", value: "PSH, ACK", note: "ACK mantiene la conexión; PSH pide entrega inmediata" },
            { name: "Ventana", value: "64240", note: "Ventana anunciada para control de flujo", example: true },
            { name: "Checksum TCP", value: "0x1A2B", note: "Calculado con pseudo-cabecera IPv4; se verifica extremo a extremo", example: true },
            { name: "Longitud cabecera", value: "20 bytes", note: "Sin opciones TCP (data offset = 5)" }
          ]
        },
        {
          layer: 7,
          label: "Datos HTTP",
          bytes: 45,
          role: "payload",
          changed: false,
          fields: [
            { name: "Método", value: "GET", note: "Carga útil entregada por L7–L5" },
            { name: "Recurso", value: "/index.html", note: "Página solicitada" },
            { name: "Host", value: "10.0.0.50", note: "Encabezado HTTP Host" }
          ]
        }
      ],
      flowRow: {
        no: 2,
        stage: "HostA L4",
        macPair: "—",
        ipPair: "192.168.1.10 → 10.0.0.50",
        pdu: "Segmento TCP",
        info: "TSAP 49152 → 80 · PSH,ACK · 65 B",
        bytes: 65
      }
    },

    {
      id: 3,
      shortTitle: "HostA · L3: Paquete IPv4",
      title: "Host Origen (Capa 3): encapsula el Segmento en un Paquete IPv4 y asigna direcciones NSAP",
      activeNode: "hostA",
      activeLayers: [3],
      direction: "down",
      transitEdge: null,
      pduName: "Paquete",
      commScope: "Vertical (NSAP) · Salto a Salto L3 (TTL)",
      narrative:
        "La Capa 3 (Red) agrega una cabecera IPv4 de 20 bytes al segmento TCP de 65 bytes, obteniendo un Paquete de 85 bytes. Las direcciones IP son los NSAP (Network Service Access Point): origen 192.168.1.10 y destino 10.0.0.50. El Host Origen compara la IP destino con su máscara /24: 10.0.0.50 no pertenece a 192.168.1.0/24, por lo que el paquete debe salir hacia el gateway predeterminado 192.168.1.1 (Router G0/0). Campos clave: versión 4, IHL 5 (20 bytes), longitud total 85, TTL inicial 64, protocolo 6 (TCP) y checksum de cabecera calculado sobre los 20 bytes de la cabecera IPv4. El payload (segmento TCP) no se altera. En este punto todavía no hay direcciones MAC; el paquete necesita una resolución de siguiente salto en L2.",
      deviceStateTitle: "Host Origen · Capa 3 y tabla de reenvío",
      deviceStateRows: [
        { k: "IP local (NSAP)", v: "192.168.1.10/24 · Máscara 255.255.255.0" },
        { k: "IP destino (NSAP)", v: "10.0.0.50/24" },
        { k: "Comparación de red", v: "192.168.1.0/24 ≠ 10.0.0.0/24 → destino fuera de la red local" },
        { k: "Siguiente salto", v: "Gateway 192.168.1.1 (Router G0/0, MAC BB:BB:BB:00:00:01)" },
        { k: "Paquete IPv4", v: "Cabecera 20 B + Segmento TCP 65 B = 85 B" },
        { k: "TTL / protocolo", v: "TTL 64 · Protocolo 6 (TCP)" },
        { k: "Siguiente capa", v: "L2 Enlace de Datos (encapsulado en trama Ethernet)" }
      ],
      pduSegments: [
        {
          layer: 3,
          label: "Cabecera IPv4",
          bytes: 20,
          role: "header",
          changed: false,
          fields: [
            { name: "Versión / IHL", value: "4 / 5 (20 bytes)", note: "IPv4 con cabecera mínima sin opciones" },
            { name: "Longitud total", value: "85 bytes", note: "20 B cabecera IPv4 + 65 B segmento TCP" },
            { name: "Identificación", value: "0x1C46", note: "Identificador para posible reensamblado", example: true },
            { name: "Flags / Fragment offset", value: "DF=1 · offset 0", note: "No fragmentar; 85 B ≤ MTU 1500 B" },
            { name: "TTL", value: "64", note: "Se decrementará en cada router L3" },
            { name: "Protocolo", value: "6 (TCP)", note: "Indica que la carga útil es un segmento TCP" },
            { name: "Checksum de cabecera", value: "0xB1E6", note: "Calculado sobre la cabecera IPv4 con el campo checksum en 0", example: true },
            { name: "IP origen (NSAP)", value: "192.168.1.10", note: "Host Origen" },
            { name: "IP destino (NSAP)", value: "10.0.0.50", note: "Host Destino; red remota alcanzable vía gateway" }
          ]
        },
        {
          layer: 4,
          label: "Cabecera TCP",
          bytes: 20,
          role: "header",
          changed: false,
          fields: [
            { name: "TSAP", value: "49152 → 80", note: "Puertos de transporte" },
            { name: "Flags", value: "PSH, ACK", note: "Control de la conexión TCP" },
            { name: "Seq / Ack", value: "1 / 1", note: "Ordenamiento y confirmación", example: true },
            { name: "Checksum TCP", value: "0x1A2B", note: "Verificación extremo a extremo", example: true }
          ]
        },
        {
          layer: 7,
          label: "Datos HTTP",
          bytes: 45,
          role: "payload",
          changed: false,
          fields: [
            { name: "Método", value: "GET", note: "Carga útil de aplicación" },
            { name: "Recurso", value: "/index.html", note: "Página solicitada" },
            { name: "Host", value: "10.0.0.50", note: "Encabezado HTTP Host" }
          ]
        }
      ],
      flowRow: {
        no: 3,
        stage: "HostA L3",
        macPair: "— (resolución pendiente)",
        ipPair: "192.168.1.10 → 10.0.0.50",
        pdu: "Paquete IPv4",
        info: "TTL 64 · Proto 6 (TCP) · 85 B",
        bytes: 85
      }
    },

    {
      id: 4,
      shortTitle: "HostA · L2: Trama Ethernet",
      title: "Host Origen (Capa 2): encapsula el Paquete en una Trama Ethernet con MAC destino del gateway y FCS",
      activeNode: "hostA",
      activeLayers: [2],
      direction: "down",
      transitEdge: null,
      pduName: "Trama",
      commScope: "Vertical (Dirección MAC) · Enlace Local (L2)",
      narrative:
        "La Capa 2 (Enlace de Datos) encapsula el paquete IPv4 de 85 bytes en una trama Ethernet. La cabecera de 14 bytes contiene la MAC destino, la MAC origen y el EtherType 0x0800 (IPv4). Como el destino IP está fuera de la red local, la MAC destino NO es la del Host Destino sino la del gateway: BB:BB:BB:00:00:01 (interfaz G0/0 del Router), obtenida mediante ARP en 192.168.1.0/24. La MAC origen es la NIC del Host Origen: AA:AA:AA:00:00:01. Al final se agrega el Trailer de 4 bytes con el FCS (CRC-32) calculado sobre cabecera y datos. La trama resultante mide 14 + 85 + 4 = 103 bytes (payload ≥ 46 B, por lo que no requiere padding). El direccionamiento es jerárquico: la IP identifica el extremo final; la MAC solo identifica el siguiente salto en el enlace local.",
      deviceStateTitle: "Host Origen · Capa 2 y resolución ARP",
      deviceStateRows: [
        { k: "MAC propia", v: "AA:AA:AA:00:00:01 (NIC del Host Origen)" },
        { k: "IP destino", v: "10.0.0.50 ∉ 192.168.1.0/24 → usar gateway" },
        { k: "ARP para el gateway", v: "192.168.1.1 → BB:BB:BB:00:00:01 (interfaz G0/0 del Router)" },
        { k: "EtherType", v: "0x0800 (IPv4)" },
        { k: "Trama Ethernet", v: "Cabecera 14 B + Datos 85 B + FCS 4 B = 103 B" },
        { k: "Padding", v: "No aplica: 85 B de payload ≥ 46 B mínimos de Ethernet" },
        { k: "Siguiente capa", v: "L1 Física (serialización en bits)" }
      ],
      pduSegments: [
        {
          layer: 2,
          label: "Cabecera Ethernet",
          bytes: 14,
          role: "header",
          changed: false,
          fields: [
            { name: "MAC destino", value: "BB:BB:BB:00:00:01", note: "Interfaz G0/0 del Router (gateway); NO es la MAC del Host Destino" },
            { name: "MAC origen", value: "AA:AA:AA:00:00:01", note: "NIC del Host Origen" },
            { name: "EtherType", value: "0x0800", note: "El campo de datos contiene un paquete IPv4" }
          ]
        },
        {
          layer: 3,
          label: "Cabecera IPv4",
          bytes: 20,
          role: "header",
          changed: false,
          fields: [
            { name: "IP origen → destino", value: "192.168.1.10 → 10.0.0.50", note: "Direccionamiento lógico extremo a extremo" },
            { name: "TTL", value: "64", note: "Aún sin decrementar" },
            { name: "Protocolo", value: "6 (TCP)", note: "Carga útil = segmento TCP" },
            { name: "Longitud total", value: "85 bytes", note: "20 B IPv4 + 65 B TCP" }
          ]
        },
        {
          layer: 4,
          label: "Cabecera TCP",
          bytes: 20,
          role: "header",
          changed: false,
          fields: [
            { name: "TSAP", value: "49152 → 80", note: "Puertos de transporte" },
            { name: "Flags", value: "PSH, ACK", note: "Control TCP" }
          ]
        },
        {
          layer: 7,
          label: "Datos HTTP",
          bytes: 45,
          role: "payload",
          changed: false,
          fields: [
            { name: "Método", value: "GET", note: "Petición HTTP" },
            { name: "Recurso", value: "/index.html", note: "Página solicitada" },
            { name: "Host", value: "10.0.0.50", note: "Encabezado HTTP Host" }
          ]
        },
        {
          layer: 2,
          label: "Trailer FCS (CRC-32)",
          bytes: 4,
          role: "trailer",
          changed: false,
          fields: [
            { name: "FCS", value: "0x7F3A9C21", note: "CRC-32 calculado sobre cabecera Ethernet + datos; el receptor lo valida para detectar errores", example: true },
            { name: "Alcance", value: "Solo el enlace HostA ↔ Router", note: "Se descarta y recalcula en cada nueva trama" }
          ]
        }
      ],
      flowRow: {
        no: 4,
        stage: "HostA L2",
        macPair: "AA:AA:AA:00:00:01 → BB:BB:BB:00:00:01",
        ipPair: "192.168.1.10 → 10.0.0.50",
        pdu: "Trama Ethernet",
        info: "EtherType 0x0800 · FCS CRC-32 · 103 B",
        bytes: 103
      }
    },

    {
      id: 5,
      shortTitle: "HostA · L1: Bits al medio",
      title: "Host Origen (Capa 1): serializa la trama en bits y los transmite por el medio físico",
      activeNode: "hostA",
      activeLayers: [1],
      direction: "down",
      transitEdge: { from: "hostA", to: "switch1", label: "Trama Ethernet por enlace UTP hacia Gi1/0/1" },
      pduName: "Bits",
      commScope: "Horizontal (Medio físico) · Tramo HostA → Switch",
      narrative:
        "La Capa 1 (Física) transmite la trama como una secuencia de bits por el medio físico (UTP Cat 6 en 1000BASE-T). La NIC agrega a nivel PHY el preámbulo de 7 bytes (10101010) y el SFD de 1 byte (10101011) para que el receptor sincronice el reloj y detecte el inicio de la trama; estos 8 bytes no forman parte de la trama lógica de 103 bytes. La trama de 103 bytes equivale a 824 bits que se codifican en señales eléctricas y viajan bit a bit hacia el puerto Gi1/0/1 del Switch. Aquí no hay direccionamiento ni procesamiento de cabeceras: la Capa 1 solo transporta señales. El Switch recibe los bits en su Capa 1 y los reconstruye en una trama para su Capa 2.",
      deviceStateTitle: "Host Origen · Capa 1 (PHY)",
      deviceStateRows: [
        { k: "Interfaz física", v: "NIC 1000BASE-T · UTP Cat 6 · full-duplex" },
        { k: "Trama lógica", v: "103 bytes = 824 bits" },
        { k: "Preámbulo + SFD", v: "8 bytes a nivel PHY (7×10101010 + 1×10101011) para sincronización" },
        { k: "Total en el medio", v: "111 bytes = 888 bits (la trama lógica sigue siendo de 103 B)" },
        { k: "Codificación", v: "Señalización eléctrica 1000BASE-T (conceptualmente bits 0/1)" },
        { k: "Destino físico", v: "Puerto Gi1/0/1 del Switch (enlace punto a punto)" }
      ],
      pduSegments: [
        {
          layer: 1,
          label: "Trama serializada en bits",
          bytes: 103,
          role: "payload",
          changed: false,
          fields: [
            { name: "Bits de la trama", value: "824 bits (103 bytes)", note: "Cabecera 14 B + paquete 85 B + FCS 4 B" },
            { name: "Preámbulo + SFD", value: "8 bytes (nivel PHY)", note: "Sincronismo de reloj y delimitador de inicio; no se cuenta en la trama lógica" },
            { name: "Medio", value: "UTP Cat 6 · 1000BASE-T", note: "Enlace físico dedicado Host Origen → Switch" },
            { name: "Modo", value: "Full-duplex", note: "Sin colisiones; cada puerto del switch es un dominio de colisión propio" }
          ]
        }
      ],
      flowRow: {
        no: 5,
        stage: "HostA L1",
        macPair: "AA:AA:AA:00:00:01 → BB:BB:BB:00:00:01",
        ipPair: "192.168.1.10 → 10.0.0.50",
        pdu: "Bits",
        info: "103 B = 824 bits por UTP (+ 8 B preámbulo/SFD PHY)",
        bytes: 103
      }
    },

    {
      id: 6,
      shortTitle: "Switch · L1–L2: Conmutación CAM",
      title: "Switch (Capas 1–2): aprende MAC origen en la tabla CAM, microsegmenta y conmuta sin tocar las cabeceras",
      activeNode: "switch1",
      activeLayers: [1, 2],
      direction: "transit",
      transitEdge: { from: "switch1", to: "router1", label: "Conmutación L2: salida por Gi1/0/2 hacia Router G0/0" },
      pduName: "Trama",
      commScope: "Horizontal (Conmutación L2) · Tramo Switch → Router dentro de la VLAN",
      narrative:
        "El Switch es un dispositivo de Capas 1 y 2: NO examina direcciones IP ni sube a Capa 3. Recibe los bits por Gi1/0/1, los recompone en trama y valida el FCS. En Capa 2 lee la MAC destino BB:BB:BB:00:00:01 y aprende la MAC origen AA:AA:AA:00:00:01 en su tabla CAM asociándola a Gi1/0/1. Consulta la CAM por la MAC destino: encuentra BB:BB:BB:00:00:01 en Gi1/0/2 (hacia el Router) y conmuta la trama únicamente por ese puerto (unicast, sin flood). La microsegmentación hace que cada puerto sea su propio dominio de colisión y que el tráfico no deseado no se reenvíe a otros segmentos. El switch es transparente: no modifica IP, MAC, TTL ni FCS; entrega exactamente la misma trama de 103 bytes. Si la MAC destino no estuviera en la CAM, haría flood por todos los puertos de la VLAN excepto el de ingreso; si el FCS fuera inválido, la descartaría.",
      deviceStateTitle: "Switch L2 · Tabla CAM y decisión de conmutación",
      deviceStateRows: [
        { k: "Puerto de ingreso", v: "Gi1/0/1 ← Host Origen (AA:AA:AA:00:00:01)" },
        { k: "Aprendizaje CAM", v: "AA:AA:AA:00:00:01 → Gi1/0/1 · VLAN 1 [aprendida al ingresar]" },
        { k: "Entrada CAM destino", v: "BB:BB:BB:00:00:01 → Gi1/0/2 · VLAN 1 [hacia Router G0/0]" },
        { k: "Decisión de reenvío", v: "Unicast solo por Gi1/0/2; no hace flood porque la MAC destino es conocida" },
        { k: "Microsegmentación", v: "Cada puerto es un dominio de colisión independiente; no reenvía a Gi1/0/1 ni a otros puertos" },
        { k: "Capas procesadas", v: "L1 (bits) → L2 (trama) → L1 (bits); NO sube a L3" },
        { k: "Modificaciones al PDU", v: "Ninguna: paquete IP, MAC, TTL y FCS permanecen intactos" }
      ],
      pduSegments: [
        {
          layer: 2,
          label: "Cabecera Ethernet (intacta)",
          bytes: 14,
          role: "header",
          changed: false,
          fields: [
            { name: "MAC destino (consultada)", value: "BB:BB:BB:00:00:01", note: "El switch la busca en la CAM → encontrada en Gi1/0/2" },
            { name: "MAC origen (aprendida)", value: "AA:AA:AA:00:00:01", note: "Se registra en la CAM como Gi1/0/1" },
            { name: "EtherType", value: "0x0800", note: "No se modifica; el switch no interpreta IPv4" }
          ]
        },
        {
          layer: 3,
          label: "Cabecera IPv4 (no examinada)",
          bytes: 20,
          role: "header",
          changed: false,
          fields: [
            { name: "IP origen → destino", value: "192.168.1.10 → 10.0.0.50", note: "El switch L2 no lee ni modifica direcciones IP" },
            { name: "TTL", value: "64", note: "No se decrementa: eso ocurre en el Router L3" },
            { name: "Longitud total", value: "85 bytes", note: "Intacta" }
          ]
        },
        {
          layer: 4,
          label: "Cabecera TCP (no examinada)",
          bytes: 20,
          role: "header",
          changed: false,
          fields: [
            { name: "TSAP", value: "49152 → 80", note: "No examinado por el switch" },
            { name: "Flags", value: "PSH, ACK", note: "Sin cambios" }
          ]
        },
        {
          layer: 7,
          label: "Datos HTTP",
          bytes: 45,
          role: "payload",
          changed: false,
          fields: [
            { name: "Método / Recurso", value: "GET /index.html", note: "Carga útil transparente para el switch" }
          ]
        },
        {
          layer: 2,
          label: "Trailer FCS (intacto)",
          bytes: 4,
          role: "trailer",
          changed: false,
          fields: [
            { name: "FCS", value: "0x7F3A9C21", note: "Se valida al ingresar y se mantiene igual porque la trama no se modifica", example: true }
          ]
        }
      ],
      flowRow: {
        no: 6,
        stage: "Switch L1–L2",
        macPair: "AA:AA:AA:00:00:01 → BB:BB:BB:00:00:01",
        ipPair: "192.168.1.10 → 10.0.0.50",
        pdu: "Trama Ethernet",
        info: "Aprende AA…:01 en Gi1/0/1 CAM y conmuta por Gi1/0/2 sin modificar",
        bytes: 103
      }
    },

    {
      id: 7,
      shortTitle: "Router · L1–L2: Desencapsulado",
      title: "Router (Capas 1–2): recibe la trama en G0/0, valida FCS y desencapsula quitando la cabecera y el trailer L2",
      activeNode: "router1",
      activeLayers: [1, 2],
      direction: "up",
      transitEdge: null,
      pduName: "Trama",
      commScope: "Vertical (Desencapsulado) · Tramo Switch → Router (entrada G0/0)",
      narrative:
        "El Router recibe los bits por su interfaz G0/0 (MAC BB:BB:BB:00:00:01) y los reconstruye en trama Ethernet. En Capa 2 valida el FCS: si el CRC-32 no coincide, descarta la trama silenciosamente; si es válido, compara la MAC destino con la de G0/0 y confirma que la trama es para él. Como es el siguiente salto del enlace local, procede al desencapsulado: elimina la cabecera Ethernet de 14 bytes y el trailer FCS de 4 bytes. La PDU que entrega a la Capa 3 es el paquete IPv4 original de 85 bytes, con TTL 64 e IP origen 192.168.1.10 / IP destino 10.0.0.50. El Router no procesa capas superiores a L3: no abre TCP ni interpreta HTTP; solo entregará el paquete a L3 si la MAC destino y el FCS son válidos.",
      deviceStateTitle: "Router · Interface G0/0 (L1–L2)",
      deviceStateRows: [
        { k: "Interfaz de ingreso", v: "G0/0 · IP 192.168.1.1/24 · MAC BB:BB:BB:00:00:01" },
        { k: "Recepción L1", v: "Bits recibidos desde Gi1/0/2 del Switch → trama de 103 B" },
        { k: "Validación FCS", v: "CRC-32 válido → acepta la trama; si falla, se descarta" },
        { k: "MAC destino", v: "BB:BB:BB:00:00:01 coincide con G0/0 → es para el router" },
        { k: "Decisión L2", v: "Desencapsula: elimina cabecera Ethernet (14 B) y trailer FCS (4 B)" },
        { k: "PDU entregada a L3", v: "Paquete IPv4 de 85 B (cabecera 20 B + TCP 65 B)" },
        { k: "Capas no procesadas", v: "L3 se procesa en el paso 8; L4–L7 no se abren en el router" }
      ],
      pduSegments: [
        {
          layer: 2,
          label: "Cabecera Ethernet (se elimina)",
          bytes: 14,
          role: "header",
          changed: false,
          fields: [
            { name: "MAC destino", value: "BB:BB:BB:00:00:01", note: "Coincide con G0/0: la trama se acepta" },
            { name: "MAC origen", value: "AA:AA:AA:00:00:01", note: "Se descarta al desencapsular L2" },
            { name: "EtherType", value: "0x0800", note: "Indica que el payload es IPv4" }
          ]
        },
        {
          layer: 3,
          label: "Cabecera IPv4 (entregada a L3)",
          bytes: 20,
          role: "header",
          changed: false,
          fields: [
            { name: "IP origen → destino", value: "192.168.1.10 → 10.0.0.50", note: "Se examina en el paso 8 (L3)" },
            { name: "TTL", value: "64", note: "Aún sin decrementar" },
            { name: "Longitud total", value: "85 bytes", note: "Intacta" }
          ]
        },
        {
          layer: 4,
          label: "Cabecera TCP",
          bytes: 20,
          role: "header",
          changed: false,
          fields: [
            { name: "TSAP", value: "49152 → 80", note: "No se procesa en el router" },
            { name: "Flags", value: "PSH, ACK", note: "Intactos" }
          ]
        },
        {
          layer: 7,
          label: "Datos HTTP",
          bytes: 45,
          role: "payload",
          changed: false,
          fields: [
            { name: "Método / Recurso", value: "GET /index.html", note: "Carga útil opaca para el router" }
          ]
        },
        {
          layer: 2,
          label: "Trailer FCS (se elimina)",
          bytes: 4,
          role: "trailer",
          changed: false,
          fields: [
            { name: "FCS", value: "0x7F3A9C21", note: "Validado correctamente; luego se descarta porque pertenece solo a la trama de entrada", example: true }
          ]
        }
      ],
      flowRow: {
        no: 7,
        stage: "Router L1–L2",
        macPair: "AA:AA:AA:00:00:01 → BB:BB:BB:00:00:01",
        ipPair: "192.168.1.10 → 10.0.0.50",
        pdu: "Trama → Paquete",
        info: "FCS válido · MAC dst = G0/0 · quita L2 (14 B + 4 B)",
        bytes: 103
      }
    },

    {
      id: 8,
      shortTitle: "Router · L3: Longest Prefix Match",
      title: "Router (Capa 3): lee la IP destino, aplica Longest Prefix Match, decrementa TTL 64→63 y recalcula el checksum IPv4",
      activeNode: "router1",
      activeLayers: [3],
      direction: "process",
      transitEdge: null,
      pduName: "Paquete",
      commScope: "Vertical (Enrutamiento L3) · Salto Router",
      narrative:
        "En Capa 3 el Router lee la IP destino 10.0.0.50 y consulta su tabla de enrutamiento aplicando Longest Prefix Match: 192.168.1.0/24 no coincide; 10.0.0.0/24 coincide y es más específica que la ruta por defecto 0.0.0.0/0 (/24 > /0), por lo que la interfaz de salida es G0/1 (10.0.0.1/24) directamente conectada. Luego realiza dos operaciones obligatorias de L3: decrementa el TTL de 64 a 63 (si llegara a 0 se descartaría el paquete y se enviaría ICMP Time Exceeded) y recalcula el checksum de la cabecera IPv4, ya que el TTL forma parte de ella. Las IP origen y destino NO cambian: no hay NAT ni reescritura de direcciones. Como la red destino es local en G0/1, el router resuelve la MAC del siguiente salto mediante ARP: pregunta '¿quién tiene 10.0.0.50?' y el Host Destino responde con DD:DD:DD:00:00:50. La PDU sigue siendo un paquete IPv4 de 85 bytes, ahora con TTL 63 y checksum actualizado.",
      deviceStateTitle: "Router · Capa 3 (tabla de rutas, TTL y ARP)",
      deviceStateRows: [
        { k: "IP destino analizada", v: "10.0.0.50" },
        { k: "Ruta 192.168.1.0/24", v: "G0/0 · directamente conectada → no coincide" },
        { k: "Ruta 10.0.0.0/24", v: "G0/1 · directamente conectada → COINCIDE (prefijo /24)" },
        { k: "Ruta 0.0.0.0/0", v: "Next hop ISP → coincide pero /0 es menos específica; pierde por LPM" },
        { k: "Longest Prefix Match", v: "Gana 10.0.0.0/24 (/24 > /0) → salida G0/1" },
        { k: "TTL", v: "64 → 63 (decremento en cada salto L3)" },
        { k: "Checksum IPv4", v: "Recalculado sobre la cabecera con TTL=63" },
        { k: "ARP en 10.0.0.0/24", v: "G0/1 pregunta por 10.0.0.50 → responde MAC DD:DD:DD:00:00:50" },
        { k: "Direccionamiento IP", v: "Origen 192.168.1.10 y destino 10.0.0.50 permanecen iguales (sin NAT)" }
      ],
      pduSegments: [
        {
          layer: 3,
          label: "Cabecera IPv4 (modificada)",
          bytes: 20,
          role: "header",
          changed: true,
          fields: [
            { name: "IP origen", value: "192.168.1.10", note: "Sin cambios: el router no traduce direcciones" },
            { name: "IP destino", value: "10.0.0.50", note: "Sin cambios; determina la ruta por LPM" },
            { name: "TTL", value: "64 → 63", note: "Decremento obligatorio en cada salto L3; si fuera 0 se descarta" },
            { name: "Checksum de cabecera", value: "Recalculado", note: "Cambia porque el TTL forma parte de la cabecera IPv4", example: true },
            { name: "Protocolo", value: "6 (TCP)", note: "Sin cambios" },
            { name: "Longitud total", value: "85 bytes", note: "Sin cambios: no hay fragmentación (85 B ≤ MTU 1500 B)" },
            { name: "Longitud cabecera", value: "20 bytes (IHL 5)", note: "Sin opciones IPv4" }
          ]
        },
        {
          layer: 4,
          label: "Cabecera TCP",
          bytes: 20,
          role: "header",
          changed: false,
          fields: [
            { name: "TSAP", value: "49152 → 80", note: "Intactos: el router no inspecciona puertos" },
            { name: "Flags", value: "PSH, ACK", note: "Sin cambios" },
            { name: "Checksum TCP", value: "0x1A2B", note: "No se recalcula: el TTL no integra la pseudo-cabecera TCP", example: true }
          ]
        },
        {
          layer: 7,
          label: "Datos HTTP",
          bytes: 45,
          role: "payload",
          changed: false,
          fields: [
            { name: "Método / Recurso", value: "GET /index.html", note: "Carga útil intacta" }
          ]
        }
      ],
      flowRow: {
        no: 8,
        stage: "Router L3",
        macPair: "— (L2 desencapsulado)",
        ipPair: "192.168.1.10 → 10.0.0.50",
        pdu: "Paquete IPv4",
        info: "LPM 10.0.0.0/24 → G0/1 · TTL 64→63 · checksum recalculado · ARP 10.0.0.50",
        bytes: 85
      }
    },

    {
      id: 9,
      shortTitle: "Router · L2–L1: Re-encapsulado",
      title: "Router (Capas 2–1): re-encapsula en una NUEVA trama Ethernet con MAC origen G0/1, MAC destino Host Destino y nuevo FCS",
      activeNode: "router1",
      activeLayers: [2, 1],
      direction: "down",
      transitEdge: { from: "router1", to: "hostB", label: "Nueva trama Ethernet por G0/1 → NIC del Host Destino" },
      pduName: "Trama",
      commScope: "Vertical (Re-encapsulado) · Tramo Router → Host Destino",
      narrative:
        "La Capa 2 del Router construye una trama completamente nueva para la red 10.0.0.0/24. La cabecera Ethernet de 14 bytes ahora lleva MAC destino DD:DD:DD:00:00:50 (NIC del Host Destino, obtenida por ARP en G0/1) y MAC origen CC:CC:CC:00:00:01 (interfaz G0/1 del Router); EtherType 0x0800. Dentro viaja el mismo paquete IPv4 de 85 bytes con IP origen 192.168.1.10, IP destino 10.0.0.50, TTL 63 y checksum recalculado. Se agrega un trailer de 4 bytes con un FCS totalmente nuevo, calculado por CRC-32 sobre esta nueva trama, porque el FCS anterior se descartó al desencapsular. La trama resultante mide 14 + 85 + 4 = 103 bytes (sin padding, ya que 85 B ≥ 46 B). Finalmente, la Capa 1 serializa la nueva trama en bits (824 bits) y los transmite por G0/1 hacia el Host Destino. Este es el punto clave del re-encapsulamiento: las direcciones IP no cambian, pero las direcciones MAC y el FCS sí cambian en cada salto.",
      deviceStateTitle: "Router · Capa 2–1 (G0/1 y nueva trama)",
      deviceStateRows: [
        { k: "Interfaz de salida", v: "G0/1 · IP 10.0.0.1/24 · MAC CC:CC:CC:00:00:01" },
        { k: "Resolución ARP", v: "10.0.0.50 → DD:DD:DD:00:00:50 (caché ARP de G0/1)" },
        { k: "Nueva MAC destino", v: "DD:DD:DD:00:00:50 (Host Destino)" },
        { k: "Nueva MAC origen", v: "CC:CC:CC:00:00:01 (Router G0/1)" },
        { k: "Nuevo FCS", v: "CRC-32 recalculado sobre la nueva trama; el FCS anterior ya no existe" },
        { k: "Paquete IP embebido", v: "85 B · IP 192.168.1.10 → 10.0.0.50 · TTL 63" },
        { k: "Trama nueva", v: "Cabecera 14 B + Paquete 85 B + FCS 4 B = 103 B (sin padding)" },
        { k: "Salida L1", v: "824 bits serializados por G0/1 (UTP) hacia el Host Destino" }
      ],
      pduSegments: [
        {
          layer: 2,
          label: "Nueva cabecera Ethernet",
          bytes: 14,
          role: "header",
          changed: true,
          fields: [
            { name: "MAC destino", value: "DD:DD:DD:00:00:50", note: "NIC del Host Destino, resuelta por ARP en 10.0.0.0/24" },
            { name: "MAC origen", value: "CC:CC:CC:00:00:01", note: "Interfaz G0/1 del Router (nueva MAC origen)" },
            { name: "EtherType", value: "0x0800", note: "El campo de datos contiene IPv4" }
          ]
        },
        {
          layer: 3,
          label: "Cabecera IPv4 (TTL 63)",
          bytes: 20,
          role: "header",
          changed: false,
          fields: [
            { name: "IP origen → destino", value: "192.168.1.10 → 10.0.0.50", note: "Extremo a extremo: no cambia en el router" },
            { name: "TTL", value: "63", note: "Ya decrementado y con checksum recalculado en el paso 8" },
            { name: "Longitud total", value: "85 bytes", note: "Sin fragmentación" }
          ]
        },
        {
          layer: 4,
          label: "Cabecera TCP",
          bytes: 20,
          role: "header",
          changed: false,
          fields: [
            { name: "TSAP", value: "49152 → 80", note: "Puertos extremo a extremo intactos" },
            { name: "Flags", value: "PSH, ACK", note: "Sin cambios" }
          ]
        },
        {
          layer: 7,
          label: "Datos HTTP",
          bytes: 45,
          role: "payload",
          changed: false,
          fields: [
            { name: "Método / Recurso", value: "GET /index.html", note: "Carga útil intacta" }
          ]
        },
        {
          layer: 2,
          label: "Nuevo Trailer FCS (CRC-32)",
          bytes: 4,
          role: "trailer",
          changed: true,
          fields: [
            { name: "FCS", value: "0xC4D2E8F1", note: "Nuevo CRC-32 calculado sobre la nueva trama; el FCS de entrada se descartó en G0/0", example: true },
            { name: "Alcance", value: "Solo el enlace Router G0/1 ↔ Host Destino", note: "Cada salto L2 genera su propio FCS" }
          ]
        }
      ],
      flowRow: {
        no: 9,
        stage: "Router L2–L1",
        macPair: "CC:CC:CC:00:00:01 → DD:DD:DD:00:00:50",
        ipPair: "192.168.1.10 → 10.0.0.50",
        pdu: "Trama Ethernet",
        info: "Re-encapsulado: nuevas MAC + nuevo FCS · TTL 63 · 103 B",
        bytes: 103
      }
    },

    {
      id: 10,
      shortTitle: "HostB · L1–L2: Recepción y FCS",
      title: "Host Destino (Capas 1–2): recibe los bits, valida el FCS, comprueba la MAC destino DD:DD:DD:00:00:50 y quita L2",
      activeNode: "hostB",
      activeLayers: [1, 2],
      direction: "up",
      transitEdge: null,
      pduName: "Trama",
      commScope: "Vertical (Desencapsulado) · Recepción Host Destino L1→L2",
      narrative:
        "La NIC del Host Destino recibe la señal física por su enlace y reconstruye la trama Ethernet. En Capa 2 valida primero el FCS mediante CRC-32: si la trama se corrompió en el medio, se descarta sin entregar nada a L3. Si el FCS es válido, compara la MAC destino con la suya: DD:DD:DD:00:00:50 coincide, por lo que la trama es para este host y la acepta. Luego desencapsula: elimina la cabecera Ethernet de 14 bytes y el trailer FCS de 4 bytes. La PDU que asciende a Capa 3 es el paquete IPv4 de 85 bytes con IP destino 10.0.0.50, TTL 63 y checksum previamente recalculado por el Router. El Host Destino no procesa todavía TCP ni HTTP: eso ocurre en los pasos 11 y 12.",
      deviceStateTitle: "Host Destino · NIC y Capa 2",
      deviceStateRows: [
        { k: "Interfaz", v: "NIC · IP 10.0.0.50/24 · MAC DD:DD:DD:00:00:50" },
        { k: "Recepción L1", v: "Bits recibidos desde G0/1 del Router → trama de 103 B" },
        { k: "Validación FCS", v: "CRC-32 válido → acepta; si falla, descarta la trama" },
        { k: "MAC destino", v: "DD:DD:DD:00:00:50 coincide con la NIC → procesa" },
        { k: "Desencapsulado", v: "Quita cabecera Ethernet (14 B) y trailer FCS (4 B)" },
        { k: "PDU entregada a L3", v: "Paquete IPv4 de 85 B (cabecera 20 B + TCP 65 B)" },
        { k: "Siguiente capa", v: "L3 Red (validación de IP destino)" }
      ],
      pduSegments: [
        {
          layer: 2,
          label: "Cabecera Ethernet (se elimina)",
          bytes: 14,
          role: "header",
          changed: false,
          fields: [
            { name: "MAC destino", value: "DD:DD:DD:00:00:50", note: "Coincide con la NIC del Host Destino → se acepta" },
            { name: "MAC origen", value: "CC:CC:CC:00:00:01", note: "Interfaz G0/1 del Router; se descarta al desencapsular" },
            { name: "EtherType", value: "0x0800", note: "Indica IPv4 en el campo de datos" }
          ]
        },
        {
          layer: 3,
          label: "Cabecera IPv4 (entregada a L3)",
          bytes: 20,
          role: "header",
          changed: false,
          fields: [
            { name: "IP origen → destino", value: "192.168.1.10 → 10.0.0.50", note: "Se valida en el paso 11" },
            { name: "TTL", value: "63", note: "Recibido tras el decremento del router" },
            { name: "Longitud total", value: "85 bytes", note: "Intacta" }
          ]
        },
        {
          layer: 4,
          label: "Cabecera TCP",
          bytes: 20,
          role: "header",
          changed: false,
          fields: [
            { name: "TSAP", value: "49152 → 80", note: "Destino puerto 80 (servidor web)" },
            { name: "Flags", value: "PSH, ACK", note: "Sin cambios" }
          ]
        },
        {
          layer: 7,
          label: "Datos HTTP",
          bytes: 45,
          role: "payload",
          changed: false,
          fields: [
            { name: "Método / Recurso", value: "GET /index.html", note: "Carga útil aún encapsulada" }
          ]
        },
        {
          layer: 2,
          label: "Trailer FCS (se elimina)",
          bytes: 4,
          role: "trailer",
          changed: false,
          fields: [
            { name: "FCS", value: "0xC4D2E8F1", note: "Validado por la NIC y luego descartado; solo protege el enlace Router ↔ Host Destino", example: true }
          ]
        }
      ],
      flowRow: {
        no: 10,
        stage: "HostB L1–L2",
        macPair: "CC:CC:CC:00:00:01 → DD:DD:DD:00:00:50",
        ipPair: "192.168.1.10 → 10.0.0.50",
        pdu: "Trama → Paquete",
        info: "FCS válido · MAC dst = NIC · quita L2 (14 B + 4 B)",
        bytes: 103
      }
    },

    {
      id: 11,
      shortTitle: "HostB · L3–L4: Entrega a TCP 80",
      title: "Host Destino (Capas 3–4): valida la IP destino 10.0.0.50, entrega al puerto TCP 80 y reensambla el segmento",
      activeNode: "hostB",
      activeLayers: [3, 4],
      direction: "up",
      transitEdge: null,
      pduName: "Segmento",
      commScope: "Vertical (SAP) · Entrega L3→L4 en Host Destino",
      narrative:
        "La Capa 3 del Host Destino valida la cabecera IPv4: versión 4, IHL 5, longitud total 85 bytes coherente, checksum de cabecera correcto, TTL 63 > 0 y protocolo 6 (TCP). Comprueba que la IP destino 10.0.0.50 coincide con su propia dirección y, como el paquete está dirigido a este host, quita la cabecera IPv4 y entrega el segmento TCP de 65 bytes a la Capa 4 indicada en el campo Protocolo (SAP entre L3 y L4). La Capa 4 verifica que el puerto destino 80 tenga un socket en escucha (servidor web), valida el checksum TCP y comprueba el número de secuencia esperado; al tratarse de un único segmento de 65 bytes con Seq=1, el reensamblado consiste en ordenar y confirmar ese segmento y extraer los 45 bytes de carga útil. El socket queda identificado por la tupla 192.168.1.10:49152 ↔ 10.0.0.50:80 en estado ESTABLISHED. El Host Destino envía un ACK implícito o diferido según su pila TCP y entrega los datos a la capa superior.",
      deviceStateTitle: "Host Destino · Capa 3 y Capa 4 (sockets)",
      deviceStateRows: [
        { k: "IP destino", v: "10.0.0.50 = dirección de la NIC local → acepta" },
        { k: "Validación IPv4", v: "Versión 4 · IHL 5 (20 B) · Longitud 85 B · Checksum OK · TTL 63 > 0 · Protocolo 6 (TCP)" },
        { k: "Entrega L3 → L4", v: "Campo Protocolo 6 → TCP; se quita la cabecera IPv4 de 20 B" },
        { k: "Puerto destino TCP", v: "80 (socket servidor web en LISTEN)" },
        { k: "Validación TCP", v: "Checksum TCP válido · Seq=1 esperado · Flags PSH+ACK" },
        { k: "Reensamblado", v: "Un único segmento de 65 B; se extraen 45 B de datos HTTP" },
        { k: "Socket", v: "192.168.1.10:49152 ↔ 10.0.0.50:80 [ESTABLISHED]" },
        { k: "Siguiente capa", v: "L5–L7 (entrega al proceso del servidor web)" }
      ],
      pduSegments: [
        {
          layer: 4,
          label: "Cabecera TCP (validada)",
          bytes: 20,
          role: "header",
          changed: false,
          fields: [
            { name: "Puerto origen (TSAP)", value: "49152", note: "Socket cliente del Host Origen", example: true },
            { name: "Puerto destino (TSAP)", value: "80", note: "Servicio HTTP en escucha en el Host Destino" },
            { name: "Flags", value: "PSH, ACK", note: "Entrega inmediata de los datos" },
            { name: "Número de secuencia", value: "1", note: "Coincide con el byte esperado; no hay huecos", example: true },
            { name: "Checksum TCP", value: "0x1A2B", note: "Verificado con la pseudo-cabecera IPv4; correcto", example: true },
            { name: "Longitud de datos", value: "45 bytes", note: "Tamaño de la carga útil HTTP" }
          ]
        },
        {
          layer: 7,
          label: "Datos HTTP (reensamblados)",
          bytes: 45,
          role: "payload",
          changed: false,
          fields: [
            { name: "Método", value: "GET", note: "Petición HTTP a entregar a L5–L7" },
            { name: "Recurso", value: "/index.html", note: "Página solicitada" },
            { name: "Host", value: "10.0.0.50", note: "Encabezado HTTP Host" }
          ]
        }
      ],
      flowRow: {
        no: 11,
        stage: "HostB L3–L4",
        macPair: "— (L2 ya desencapsulado)",
        ipPair: "192.168.1.10 → 10.0.0.50",
        pdu: "Segmento TCP",
        info: "IP dst = local · checksum TCP OK · TSAP 80 · reensambla 65 B",
        bytes: 65
      }
    },

    {
      id: 12,
      shortTitle: "HostB · L5–L7: Servidor web",
      title: "Host Destino (Capas 5, 6 y 7): entrega la carga útil HTTP al servidor web y procesa GET /index.html",
      activeNode: "hostB",
      activeLayers: [7, 6, 5],
      direction: "up",
      transitEdge: null,
      pduName: "Datos",
      commScope: "Vertical (PU/TSAP) · Entrega L5→L7 al servidor web",
      narrative:
        "La Capa 4 entrega los 45 bytes de datos al servicio identificado por el puerto 80, que es el proceso servidor web del Host Destino. La Capa 5 (Sesión) mantiene el diálogo HTTP sobre la conexión TCP ya establecida; la Capa 6 (Presentación) interpreta el texto en ASCII/UTF-8 y valida el formato de las cabeceras; la Capa 7 (Aplicación) interpreta la petición GET /index.html y genera la respuesta correspondiente (por ejemplo, 200 OK con el contenido de index.html). Se completa así el recorrido de extremo a extremo: el mensaje HTTP original viajó intacto a través de dos encapsulados y desencapsulados L2, un re-encapsulado con nuevas MAC y nuevo FCS en el router, y un decremento de TTL en Capa 3. Las direcciones IP de origen y destino nunca cambiaron; las MAC y el FCS cambiaron en cada tramo L2; el switch solo conmutó en L2 y el router solo enrutó en L3.",
      deviceStateTitle: "Host Destino · Capas 5–7 (servidor web)",
      deviceStateRows: [
        { k: "Entrega L4 → L5", v: "45 B de carga útil al proceso servidor web (puerto 80)" },
        { k: "Sesión (L5)", v: "Diálogo HTTP asociado a la conexión TCP 192.168.1.10:49152 ↔ 10.0.0.50:80" },
        { k: "Presentación (L6)", v: "Texto ASCII/UTF-8; cabeceras HTTP válidas" },
        { k: "Aplicación (L7)", v: "Servidor web interpreta GET /index.html" },
        { k: "Respuesta esperada", v: "HTTP/1.1 200 OK con el recurso index.html (flujo inverso futuro)" },
        { k: "Integridad del dato", v: "Payload HTTP de 45 B idéntico al generado en el paso 1" },
        { k: "Recorrido completo", v: "HostA L7→L1 (pasos 1–5) · Switch L1–L2 (6) · Router L1→L3→L1 (7–9) · HostB L1→L7 (10–12)" }
      ],
      pduSegments: [
        {
          layer: 7,
          label: "Datos HTTP (entregados)",
          bytes: 45,
          role: "payload",
          changed: false,
          fields: [
            { name: "Método", value: "GET", note: "La aplicación del servidor interpreta la petición" },
            { name: "Recurso", value: "/index.html", note: "Archivo solicitado en el servidor web" },
            { name: "Versión", value: "HTTP/1.1", note: "Semántica de aplicación" },
            { name: "Host", value: "10.0.0.50", note: "Coincide con el Host Destino" },
            { name: "Tamaño final", value: "45 bytes", note: "Mismo payload generado en el paso 1, sin alteraciones" }
          ]
        }
      ],
      flowRow: {
        no: 12,
        stage: "HostB L5–L7",
        macPair: "—",
        ipPair: "192.168.1.10 → 10.0.0.50",
        pdu: "Datos (HTTP)",
        info: "Servidor web recibe GET /index.html (45 B) · fin del recorrido",
        bytes: 45
      }
    }
  ]
};
