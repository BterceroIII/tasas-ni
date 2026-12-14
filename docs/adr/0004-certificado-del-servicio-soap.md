# 0004. Incluir el certificado intermedio del servicio SOAP

Estado: aceptada, 13 de diciembre de 2026.

## Contexto

`servicios.bcn.gob.ni` envía un certificado intermedio que no corresponde al suyo.
Node.js no puede verificar la cadena y rechaza la conexión.

## Opciones

1. Desactivar la verificación TLS. Cualquiera en la red podría cambiar los valores.
2. Incluir en el código el intermedio correcto.

## Decisión

La opción 2. El certificado es público y está firmado por DigiCert Global Root G2,
que Node.js ya acepta. Se agrega a las raíces normales, no las reemplaza.

| Dato | Valor |
|---|---|
| Nombre | DigiCert Global G2 TLS RSA SHA256 2020 CA1 |
| Vence | 29 de marzo de 2031 |
| SHA-256 | `C8:02:5F:9F:C6:5F:DF:C9:5B:3C:A8:CC:78:67:B9:A5:87:B5:27:79:73:95:79:17:46:3F:C8:13:D0:B6:25:A9` |

## Consecuencias

El certificado del servidor vence el 30 de enero de 2027. Al renovarlo, el
intermedio puede cambiar. La ingesta fallaría con
`unable to verify the first certificate`. En ese caso:

1. Ver quién firma el certificado nuevo:
   `openssl s_client -connect servicios.bcn.gob.ni:443 </dev/null | openssl x509 -noout -issuer`
2. Bajar ese intermedio del sitio de la autoridad que lo firma.
3. Comprobarlo con `openssl verify`.
4. Reemplazarlo en `src/commons/http/digicert-intermediate.ts`.
