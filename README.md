# Kaiten · web para un restaurante de sushi (demo)

Demo de un restaurante ficticio: la carta gira en una cinta interactiva, se puede reservar mesa, hablar con un chat y pedir como si hubieras escaneado el QR de tu mesa.

**Ver la demo:** https://guntelsitou.github.io/kaiten-sushi-demo/

## Qué se puede probar

- **Reservar mesa:** personas, día y hora, con validación de los datos.
- **Pedir desde la mesa 4:** el enlace de arriba simula el QR de una mesa.
- **Chat:** prueba «mesa para 2 el viernes a las 21:00», cambia la hora o cancela.

Todo ocurre en el navegador: esta versión no envía ni guarda datos, y el chat usa respuestas guiadas, sin IA.

## La versión completa

En el proyecto original, la web valida los datos en el servidor y los envía a n8n, que los apunta en Google Sheets y Google Calendar. Cada mesa tiene un QR firmado, para que no se pueda pedir desde fuera del local. Ese código no está en este repositorio.

## Tecnología

Next.js, React, TypeScript y Tailwind CSS. Se publica con GitHub Actions y GitHub Pages.

```bash
npm install
npm run dev
```

## Créditos

Foto del comedor: Wilfredor (CC0, Wikimedia Commons). Cinta y platos de muestra: componente de 21st.dev.

Hecho por Mateo Estremeiro · [StarkFlows](https://starkflows.com)
