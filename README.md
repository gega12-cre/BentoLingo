# BentoLingo: Tasty Word Quest

## 📖 Descripción general

**BentoLingo: Tasty Word Quest** es un juego educativo interactivo para aprender vocabulario de comida y cultura en tres idiomas: Inglés, Euskara y Español. Inspirado en la filosofía de "tecnología divertida y sabrosa", combina gameplay adictivo con contenido educativo auténtico.

## 🎯 Características principales

- **3 Idiomas**: Inglés, Euskara y Español con traducciones y curiosidades culturales
- **3 Modos de juego**:
  - *Modo Visual Kids*: Sin límite de tiempo, perfecto para aprender tranquilo
  - *Modo Speed Chef*: Contra el reloj de 45 segundos, ¡pon a prueba tus reflejos!
- **15 platos y alimentos variados**: Desde paella hasta sushi, pasando por tacos y pizza
- **Sistema de rangos persistente**: Pinche → Cocinero → Chef Ejecutivo (guardado en localStorage)
- **Diseño responsive**: Perfecto en móviles de 375px sin scroll vertical innecesario
- **Sintetizador de audio nativo**: Efectos de sonido sin depender de archivos externos
- **Dato del Chef IA**: Curiosidades culturales que aparecen al acertar

## 📁 Estructura de carpetas

```
BentoLingo/
├── index.html          # Estructura principal de la aplicación
├── css/
│   └── styles.css      # Estilos responsive, animaciones y diseño mobile-first
├── js/
│   ├── vocabulary.js   # Base de datos de platos, traducciones y datos culturales
│   ├── audio.js        # Motor de sonidos sintetizados con Web Audio API
│   └── app.js          # Lógica del juego, puntuación, temporizador y localStorage
└── assets/
    └── icons/          # Preparado para iconos y favicon SVG
```

## 🚀 Cómo ejecutar

### En local

1. Clona o descarga el proyecto
2. Abre `index.html` en cualquier navegador moderno
3. No se requiere ningún servidor local ni dependencias

### Despliegue

Fácil despliegue en:
- **GitHub Pages**: Sube el repositorio y configura la rama `main` / carpeta `/(root)`
- **Vercel**: Importa el repositorio y despliega automáticamente
- **Netlify**: Arrastra la carpeta del proyecto al desplegador

## 🎨 Tecnologías utilizadas

- **HTML5 semántico** con estructura de vistas gestionadas dinámicamente
- **CSS3** con diseño mobile-first, `clamp()`, `100dvh`, `flex`/`grid` y animaciones CSS
- **JavaScript puro (ES6+)** sin librerías externas
- **Web Audio API** para síntesis de sonido nativa
- **localStorage** para persistencia de rangos y preferencias de audio

## 📚 Contenido

- **15 platos y alimentos** con datos culturales en los 3 idiomas
- **3 vistas/pantallas**: Inicio, Juego, Resultados
- **Sistema de puntuación**: Puntos base + bonus por racha + bonus de tiempo (Speed Chef)
- **3 rangos culinarios**: Pinche (0-99 pts), Cocinero (100-299 pts), Chef Ejecutivo (300+ pts)