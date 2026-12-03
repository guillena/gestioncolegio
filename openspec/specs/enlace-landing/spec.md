# enlace-landing Specification

## Purpose

Permitir que los visitantes en las pantallas públicas de acceso (`/login` y `/registro`) naveguen directamente hacia la landing page oficial `https://www.sinplanilla.com`.

## Requirements

### Requirement: Enlace directo a la landing page desde login y registro

El sistema SHALL mostrar un enlace visible con el texto **"Volver a sinplanilla.com"** apuntando a `https://www.sinplanilla.com` (abriendo en la misma pestaña) tanto en `/login` como en `/registro`.

#### Scenario: Enlace visible y válido en /login
- **WHEN** un visitante abre `/login` en desktop o mobile
- **THEN** visualiza el enlace **"Volver a sinplanilla.com"** con `href="https://www.sinplanilla.com"` y sin `target="_blank"`

#### Scenario: Enlace visible y válido en /registro
- **WHEN** un visitante abre `/registro` en desktop o mobile
- **THEN** visualiza el enlace **"Volver a sinplanilla.com"** con `href="https://www.sinplanilla.com"` y sin `target="_blank"`
