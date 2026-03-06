OBLIGATED_ACCOUNTING = (
    ('SI', 'Si'),
    ('NO', 'No'),
)

ENVIRONMENT_TYPE = (
    (1, 'PRUEBAS'),
    (2, 'PRODUCCIÓN'),
)

EMISSION_TYPE = (
    (1, 'Emisión Normal'),
)

RETENTION_AGENT = (
    ('SI', 'Si'),
    ('NO', 'No'),
)

REGIMEN_RIMPE = (
    ('', 'Regimen General'),
    ('CONTRIBUYENTE RÉGIMEN RIMPE', 'Rimpe Emprendedor'),
    ('CONTRIBUYENTE NEGOCIO POPULAR - RÉGIMEN RIMPE', 'Rimpe Negocio Popular'),
)

TAX_PERCENTAGE = (
    (0, '0%'),
    (2, '12%'),
    (3, '14%'),
    (4, '15%'),
    (5, '5%'),
    (6, 'No Objeto de Impuesto'),
    (7, 'Exento de IVA'),
    (8, 'IVA diferenciado'),
    (10, '13%'),
)

PAYMENT_TYPE = (
    ('efectivo', 'Efectivo'),
    ('credito', 'Credito'),
)

PAYMENT_METHOD = (
    ('efectivo', 'Efectivo'),
    ('tarjeta_credito', 'Tarjeta de Crédito'),
    ('tarjeta_debito', 'Tarjeta de Débito'),
    ('transferencia', 'Transferencia'),
)

CASH_MOVEMENT_TYPE = (
    ('ingreso', 'Entrada'),
    ('egreso', 'Salida'),
)

IDENTIFICATION_TYPE = (
    ('13', 'Cédula de ciudadanía'),
    ('31', 'NIT'),
    ('11', 'Registro civil de nacimiento'),
    ('12', 'Tarjeta de identidad'),
    ('21', 'Tarjeta de extranjería'),
    ('22', 'Cédula de extranjería'),
    ('41', 'Pasaporte'),
    ('42', 'Documento de identificación extranjero'),
    ('47', 'PEP'),
    ('50', 'NIT de otro país'),
    ('91', 'NUIP'),
)

PERSON_TYPE = (
    ('1', 'Persona Jurídica y asimiladas'),
    ('2', 'Persona Natural y asimiladas'),
)

LIABILITY_TYPE = (
    ('R-99-PN', 'R-99-PN - NO RESPONSABLE'),
    ('O-13', 'O-13 - GRAN CONTRIBUYENTE'),
    ('O-15', 'O-15 - AUTORRETENEDOR'),
    ('O-23', 'O-23 - AGENTE DE RETENCIÓN IVA'),
    ('O-47', 'O-47 - REGIMEN SIMPLE DE TRIBUTACION'),
)

TAX_LIABILITY_TYPE = (
    ('ZZ', 'ZZ - No aplica'),
    ('01', 'IVA'),
    ('04', 'INC'),
    ('ZA', 'IVA e INC'),
)

TAX_RATE_CHOICES = (
    ('0.19', 'A - 19%'),
    ('0.05', 'B - 5%'),
    ('0.00', 'Exento - 0%'),
)

DEPARTMENTS_COL = (
    ('AMAZONAS', 'AMAZONAS'),
    ('ANTIOQUIA', 'ANTIOQUIA'),
    ('ARAUCA', 'ARAUCA'),
    ('ATLANTICO', 'ATLANTICO'),
    ('BOLIVAR', 'BOLIVAR'),
    ('BOYACA', 'BOYACA'),
    ('CALDAS', 'CALDAS'),
    ('CAQUETA', 'CAQUETA'),
    ('CASANARE', 'CASANARE'),
    ('CAUCA', 'CAUCA'),
    ('CESAR', 'CESAR'),
    ('CHOCO', 'CHOCO'),
    ('CORDOBA', 'CORDOBA'),
    ('CUNDINAMARCA', 'CUNDINAMARCA'),
    ('GUAINIA', 'GUAINIA'),
    ('GUAVIARE', 'GUAVIARE'),
    ('HUILA', 'HUILA'),
    ('LA GUAJIRA', 'LA GUAJIRA'),
    ('MAGDALENA', 'MAGDALENA'),
    ('META', 'META'),
    ('NARIÑO', 'NARIÑO'),
    ('NORTE DE SANTANDER', 'NORTE DE SANTANDER'),
    ('PUTUMAYO', 'PUTUMAYO'),
    ('QUINDIO', 'QUINDIO'),
    ('RISARALDA', 'RISARALDA'),
    ('SAN ANDRES Y PROVIDENCIA', 'SAN ANDRES Y PROVIDENCIA'),
    ('SANTANDER', 'SANTANDER'),
    ('SUCRE', 'SUCRE'),
    ('TOLIMA', 'TOLIMA'),
    ('VALLE DEL CAUCA', 'VALLE DEL CAUCA'),
    ('VAUPES', 'VAUPES'),
    ('VICHADA', 'VICHADA'),
    ('BOGOTA', 'BOGOTA'),
)

VOUCHER_TYPE = (
    ('01', 'FACTURA'),
    ('04', 'NOTA DE CRÉDITO'),
    ('08', 'TICKET DE VENTA'),
)

VOUCHER_STAGE = (
    ('xml_creation', 'Creación del XML'),
    ('xml_signature', 'Firma del XML'),
    ('xml_validation', 'Validación del XML'),
    ('xml_authorized', 'Autorización del XML'),
    ('sent_by_email', 'Enviado por email'),
)

INVOICE_STATUS = (
    ('without_authorizing', 'Sin Autorizar'),
    ('authorized', 'Autorizada'),
    ('authorized_and_sent_by_email', 'Autorizada y enviada por email'),
    ('canceled', 'Anulado'),
)

INVOICE_PAYMENT_METHOD = (
    ('01', 'SIN UTILIZACION DEL SISTEMA FINANCIERO'),
    ('15', 'COMPENSACIÓN DE DEUDAS'),
    ('16', 'TARJETA DE DÉBITO'),
    ('17', 'DINERO ELECTRÓNICO'),
    ('18', 'TARJETA PREPAGO'),
    ('20', 'OTROS CON UTILIZACION DEL SISTEMA FINANCIERO'),
    ('21', 'ENDOSO DE TÍTULOS'),
)

TAX_CODES = (
    (2, 'IVA'),
    (3, 'ICE'),
    (5, 'IRBPNR'),
)
