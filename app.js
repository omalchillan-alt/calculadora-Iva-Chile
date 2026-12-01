        function calculadoraIva() {
            return {
                modo: 'bruto', // 'bruto' o 'neto'
                mostrarDecimales: false, // false: Redondeo oficial SII ($ enteros), true: 2 decimales exactos
                montoRaw: '',
                montoDisplay: '',
                
                // Valores según Redondeo Oficial SII (Art. 21 Ley 18.267)
                netoSII: 0,
                ivaSII: 0,
                totalSII: 0,

                // Valores matemáticos exactos (con decimales)
                netoExacto: 0,
                ivaExacto: 0,
                totalExacto: 0,

                // Variables de operación aritmética (+, -, *, /)
                valorPrevio: null,
                operador: null,
                esperandoNuevoNumero: false,
                historialOperacion: '',

                copiado: false,

                setModo(nuevoModo) {
                    this.modo = nuevoModo;
                    this.calcular();
                },

                agregarDigito(digito) {
                    if (this.esperandoNuevoNumero) {
                        this.montoRaw = digito;
                        this.esperandoNuevoNumero = false;
                    } else {
                        if (this.montoRaw === '0') {
                            this.montoRaw = digito;
                        } else {
                            // Si ya tiene coma, permitir máx 2 decimales
                            if (this.montoRaw.includes(',')) {
                                const partes = this.montoRaw.split(',');
                                if (partes[1] && partes[1].length >= 2) return;
                            }
                            if (this.montoRaw.length >= 14) return;
                            this.montoRaw += digito;
                        }
                    }
                    this.actualizarDesdeRaw();
                },

                agregarComa() {
                    if (this.esperandoNuevoNumero) {
                        this.montoRaw = '0,';
                        this.esperandoNuevoNumero = false;
                    } else {
                        if (this.montoRaw.includes(',')) return;
                        if (!this.montoRaw) {
                            this.montoRaw = '0,';
                        } else {
                            this.montoRaw += ',';
                        }
                    }
                    this.actualizarDesdeRaw();
                },

                agregarCeros(ceros) {
                    if (this.esperandoNuevoNumero) return;
                    if (!this.montoRaw || this.montoRaw === '0') return;
                    if (this.montoRaw.includes(',')) return; // No agregar bloques de ceros en decimales
                    if (this.montoRaw.length + ceros.length > 14) return;
                    this.montoRaw += ceros;
                    this.actualizarDesdeRaw();
                },

                borrarDigito() {
                    if (this.esperandoNuevoNumero) return;
                    this.montoRaw = this.montoRaw.slice(0, -1);
                    this.actualizarDesdeRaw();
                },

                limpiar() {
                    this.montoRaw = '';
                    this.montoDisplay = '';
                    this.valorPrevio = null;
                    this.operador = null;
                    this.esperandoNuevoNumero = false;
                    this.historialOperacion = '';
                    this.netoSII = 0;
                    this.ivaSII = 0;
                    this.totalSII = 0;
                    this.netoExacto = 0;
                    this.ivaExacto = 0;
                    this.totalExacto = 0;
                },

                ejecutarOperacion(op) {
                    const valActual = this.obtenerValorNumerico();
                    if (this.operador && !this.esperandoNuevoNumero) {
                        this.resolverAritmetica();
                    } else {
                        this.valorPrevio = valActual;
                    }
                    this.operador = op;
                    const simbolo = op === '*' ? '×' : (op === '/' ? '÷' : (op === '-' ? '−' : op));
                    this.historialOperacion = `${this.formatearNumero(this.valorPrevio)} ${simbolo}`;
                    this.esperandoNuevoNumero = true;
                },

                resolverAritmetica() {
                    if (this.operador === null || this.valorPrevio === null) {
                        this.calcular();
                        return;
                    }
                    const valActual = this.obtenerValorNumerico();
                    let resultado = 0;
                    const a = this.valorPrevio;
                    const b = valActual;

                    switch (this.operador) {
                        case '+': resultado = a + b; break;
                        case '-': resultado = a - b; break;
                        case '*': resultado = a * b; break;
                        case '/': resultado = b !== 0 ? a / b : 0; break;
                    }

                    resultado = Math.round(resultado * 100) / 100;
                    if (!isFinite(resultado) || isNaN(resultado)) {
                        resultado = 0;
                    }
                    const simbolo = this.operador === '*' ? '×' : (this.operador === '/' ? '÷' : (this.operador === '-' ? '−' : this.operador));
                    this.historialOperacion = `${this.formatearNumero(a)} ${simbolo} ${this.formatearNumero(b)} =`;

                    if (resultado % 1 === 0) {
                        this.montoRaw = resultado.toString();
                    } else {
                        this.montoRaw = resultado.toFixed(2).replace('.', ',');
                    }

                    this.valorPrevio = resultado;
                    this.operador = null;
                    this.esperandoNuevoNumero = true;
                    this.actualizarDesdeRaw();
                },

                formatearNumero(num) {
                    if (num === null || num === undefined) return '0';
                    if (num % 1 === 0) {
                        return num.toLocaleString('es-CL');
                    }
                    return num.toLocaleString('es-CL', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
                },

                modoRapido100k(cantidad) {
                    const actual = this.obtenerValorNumerico() || 0;
                    const nuevo = Math.round(actual + cantidad);
                    this.montoRaw = nuevo.toString();
                    this.actualizarDesdeRaw();
                },

                alEnfocarInput(e) {
                    if (this.esperandoNuevoNumero) {
                        this.montoRaw = '';
                        this.montoDisplay = '';
                        this.esperandoNuevoNumero = false;
                        e.target.value = '';
                    }
                },

                onInputManual(textoIngresado) {
                    if (!textoIngresado) {
                        this.montoRaw = '';
                        this.montoDisplay = '';
                        this.netoSII = 0;
                        this.ivaSII = 0;
                        this.totalSII = 0;
                        this.netoExacto = 0;
                        this.ivaExacto = 0;
                        this.totalExacto = 0;
                        return;
                    }

                    // Limitar longitud para prevenir Denial of Service por cadenas masivas
                    let texto = String(textoIngresado).trim().slice(0, 30);

                    // Si el usuario acaba de presionar '.' al final en teclado numérico Android, tratarlo como coma decimal
                    if (texto.endsWith('.') && !this.montoRaw.includes(',')) {
                        texto = texto.slice(0, -1) + ',';
                    }

                    // Si contiene coma explícita (decimal chileno):
                    if (texto.includes(',')) {
                        const partes = texto.split(',');
                        // La parte entera limpia de cualquier punto de miles
                        const enteroLimpio = partes[0].replace(/\D/g, '') || '0';
                        // La parte decimal limpia (máximo 2 dígitos)
                        const decimalLimpio = partes[1].replace(/\D/g, '').slice(0, 2);
                        this.montoRaw = enteroLimpio + ',' + decimalLimpio;
                    } else {
                        // No tiene coma. Quitar cualquier punto de miles o carácter no numérico.
                        // "17.850" se convierte correctamente en 17850 sin inventar ninguna coma.
                        const soloDigitos = texto.replace(/\D/g, '');
                        this.montoRaw = soloDigitos;
                    }

                    this.esperandoNuevoNumero = false;
                    this.actualizarDesdeRaw();
                },

                obtenerValorNumerico() {
                    if (!this.montoRaw) return 0;
                    const formateado = this.montoRaw.replace(',', '.');
                    return parseFloat(formateado) || 0;
                },

                actualizarDesdeRaw() {
                    if (!this.montoRaw) {
                        this.montoDisplay = '';
                        this.netoSII = 0;
                        this.ivaSII = 0;
                        this.totalSII = 0;
                        this.netoExacto = 0;
                        this.ivaExacto = 0;
                        this.totalExacto = 0;
                        return;
                    }

                    // Formatear separador de miles visual manteniendo la coma
                    if (this.montoRaw.includes(',')) {
                        const partes = this.montoRaw.split(',');
                        const enteros = parseInt(partes[0], 10) || 0;
                        const enterosFormateados = enteros.toLocaleString('es-CL');
                        this.montoDisplay = enterosFormateados + ',' + partes[1];
                    } else {
                        const enteros = parseInt(this.montoRaw, 10) || 0;
                        this.montoDisplay = enteros.toLocaleString('es-CL');
                    }

                    this.calcular();
                },

                manejarTeclado(e) {
                    // Permitir combinaciones del sistema (Ctrl+C, Ctrl+V, F5, Tab, etc.)
                    if (e.ctrlKey || e.metaKey || e.altKey) return;
                    if (e.key === 'Tab' || e.key === 'F5' || e.key === 'F12') return;

                    const enInput = e.target && e.target.tagName === 'INPUT';

                    // Evitar que Enter/Espacio reactiven un botón que quedó enfocado tras un clic
                    if (!enInput && document.activeElement && document.activeElement.tagName === 'BUTTON') {
                        document.activeElement.blur();
                    }

                    // Operaciones aritméticas: +, -, *, /, x, X (funcionan incluso dentro del input)
                    if (e.key === '+' || e.key === '-' || e.key === '*' || e.key === '/' || e.key === 'x' || e.key === 'X') {
                        e.preventDefault();
                        const op = (e.key === 'x' || e.key === 'X' || e.key === '*') ? '*' : e.key;
                        this.ejecutarOperacion(op);
                        return;
                    }

                    // Resultado / Igual: Enter o =
                    if (e.key === 'Enter' || e.key === '=') {
                        e.preventDefault();
                        this.resolverAritmetica();
                        return;
                    }

                    // Limpiar todo: Escape o letra C / c
                    if (e.key === 'Escape' || e.key.toLowerCase() === 'c') {
                        e.preventDefault();
                        this.limpiar();
                        return;
                    }

                    // Si el foco está en el <input> (teclado virtual de Android o edición directa),
                    // dejar que @input maneje dígitos, coma, punto y borrado nativamente.
                    if (enInput) return;

                    // 1. Números del teclado (0-9)
                    if (e.key >= '0' && e.key <= '9') {
                        e.preventDefault();
                        this.agregarDigito(e.key);
                        return;
                    }

                    // 4. Coma o punto decimal: , o .
                    if (e.key === ',' || e.key === '.') {
                        e.preventDefault();
                        this.agregarComa();
                        return;
                    }

                    // 5. Borrar: Backspace o Delete
                    if (e.key === 'Backspace' || e.key === 'Delete') {
                        e.preventDefault();
                        this.borrarDigito();
                        return;
                    }
                },

                manejarPegado(e) {
                    const texto = (e.clipboardData || window.clipboardData)?.getData('text');
                    if (texto) {
                        e.preventDefault();
                        this.onInputManual(texto);
                    }
                },

                /**
                 * LÓGICA OFICIAL DE CÁLCULO Y REDONDEO DEL SII (www.sii.cl)
                 * Art. 21 Ley N° 18.267:
                 * - Fracciones < 0,50 se desprecian (bajan al entero).
                 * - Fracciones >= 0,50 se elevan al entero superior.
                 * - Cuadratura contable obligatoria: Total = Neto + IVA.
                 */
                calcular() {
                    const val = this.obtenerValorNumerico();
                    if (val === 0) {
                        this.netoSII = 0;
                        this.ivaSII = 0;
                        this.totalSII = 0;
                        this.netoExacto = 0;
                        this.ivaExacto = 0;
                        this.totalExacto = 0;
                        return;
                    }

                    if (this.modo === 'bruto') {
                        // Teniendo el Total Bruto:
                        // Cálculo matemático exacto:
                        this.totalExacto = val;
                        this.netoExacto = val / 1.19;
                        this.ivaExacto = this.totalExacto - this.netoExacto;

                        // Lógica Oficial SII para DTE / Boletas / Facturas:
                        // 1. El neto se redondea según Art. 21 Ley 18.267
                        this.netoSII = Math.round(this.netoExacto);
                        this.totalSII = Math.round(val);
                        // 2. El IVA se obtiene por diferencia para asegurar Total = Neto + IVA sin descuadre de $1
                        this.ivaSII = this.totalSII - this.netoSII;

                    } else {
                        // Teniendo el Neto:
                        // Cálculo matemático exacto:
                        this.netoExacto = val;
                        this.ivaExacto = val * 0.19;
                        this.totalExacto = this.netoExacto + this.ivaExacto;

                        // Lógica Oficial SII para Facturación Electrónica:
                        // 1. Neto oficial en pesos
                        this.netoSII = Math.round(val);
                        // 2. IVA oficial = Redondeo del 19% del neto
                        this.ivaSII = Math.round(this.netoSII * 0.19);
                        // 3. Total oficial = Neto + IVA
                        this.totalSII = this.netoSII + this.ivaSII;
                    }
                },

                redondearSII(num) {
                    // Implementación directa del Art. 21 Ley 18.267 (Half-up hacia entero)
                    return Math.round(num);
                },

                formatearValor(valor, conDecimales) {
                    if (conDecimales) {
                        return '$ ' + valor.toLocaleString('es-CL', {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2
                        });
                    }
                    return '$ ' + Math.round(valor).toLocaleString('es-CL', {
                        minimumFractionDigits: 0,
                        maximumFractionDigits: 0
                    });
                },

                convertirGrupoPalabras(n) {
                    if (n === 0) return '';
                    if (n === 100) return 'cien';

                    const unidades = ['', 'un', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve'];
                    const especiales10 = ['diez', 'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve'];
                    const especiales20 = ['veinte', 'veintiún', 'veintidós', 'veintitrés', 'veinticuatro', 'veinticinco', 'veintiséis', 'veintisiete', 'veintiocho', 'veintinueve'];
                    const decenas = ['', '', '', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa'];
                    const centenas = ['', 'ciento', 'doscientos', 'trescientos', 'cuatrocientos', 'quinientos', 'seiscientos', 'setecientos', 'ochocientos', 'novecientos'];

                    const c = Math.floor(n / 100);
                    const resto = n % 100;
                    const partes = [];

                    if (c > 0) partes.push(centenas[c]);

                    if (resto > 0) {
                        if (resto < 10) {
                            partes.push(unidades[resto]);
                        } else if (resto < 20) {
                            partes.push(especiales10[resto - 10]);
                        } else if (resto < 30) {
                            partes.push(especiales20[resto - 20]);
                        } else {
                            const d = Math.floor(resto / 10);
                            const u = resto % 10;
                            partes.push(u > 0 ? `${decenas[d]} y ${unidades[u]}` : decenas[d]);
                        }
                    }
                    return partes.join(' ');
                },

                convertirEnteroPalabras(n) {
                    if (n === 0) return 'cero';
                    const convertirMiles = (num) => {
                        if (num === 0) return '';
                        const miles = Math.floor(num / 1000);
                        const resto = num % 1000;
                        const partes = [];
                        if (miles === 1) {
                            partes.push('mil');
                        } else if (miles > 1) {
                            partes.push(`${this.convertirGrupoPalabras(miles)} mil`);
                        }
                        if (resto > 0) partes.push(this.convertirGrupoPalabras(resto));
                        return partes.join(' ');
                    };

                    const millones = Math.floor(n / 1000000);
                    const restoMillon = n % 1000000;
                    const partes = [];

                    if (millones === 1) {
                        partes.push('un millón');
                    } else if (millones > 1) {
                        partes.push(`${convertirMiles(millones)} millones`);
                    }

                    if (restoMillon > 0) {
                        partes.push(convertirMiles(restoMillon));
                    }

                    return partes.join(' ');
                },

                numeroAPalabras(valor, conDecimales = false) {
                    if (!isFinite(valor) || isNaN(valor)) return 'cero pesos';
                    const esNegativo = valor < 0;
                    const absVal = Math.abs(valor);

                    const redondeado = conDecimales ? Math.round(absVal * 100) / 100 : Math.round(absVal);
                    const entero = Math.floor(redondeado);
                    const centavos = conDecimales ? Math.round((redondeado - entero) * 100) : 0;

                    let texto = this.convertirEnteroPalabras(entero);
                    if (entero > 0 && entero % 1000000 === 0) {
                        texto += ' de';
                    }
                    texto += entero === 1 ? ' peso' : ' pesos';

                    if (centavos > 0) {
                        texto += ` con ${this.convertirEnteroPalabras(centavos)} ${centavos === 1 ? 'centavo' : 'centavos'}`;
                    }

                    return esNegativo ? `menos ${texto}` : texto;
                },

                obtenerTotalEnPalabras() {
                    const valor = this.mostrarDecimales ? this.totalExacto : this.totalSII;
                    return this.numeroAPalabras(valor, this.mostrarDecimales);
                },

                copiarResultados() {
                    const tipoModo = this.modo === 'bruto' ? 'Monto Bruto Total' : 'Monto Neto';
                    const texto = [
                        `--- CÁLCULO IVA CHILE 19% (NORMA SII) ---`,
                        `Modo: ${tipoModo}`,
                        `Monto Ingresado: $ ${this.montoDisplay}`,
                        ``,
                        `[RESULTADOS OFICIALES SII - LEY N° 18.267]`,
                        `Monto Neto: ${this.formatearValor(this.netoSII, false)}`,
                        `IVA (19%): ${this.formatearValor(this.ivaSII, false)}`,
                        `Total Final: ${this.formatearValor(this.totalSII, false)}`,
                        `Son: ${this.numeroAPalabras(this.totalSII, false)}`,
                        ``,
                        `[DETALLE MATEMÁTICO EXACTO]`,
                        `Neto exacto: ${this.formatearValor(this.netoExacto, true)}`,
                        `IVA exacto: ${this.formatearValor(this.ivaExacto, true)}`,
                        `Total exacto: ${this.formatearValor(this.totalExacto, true)}`,
                        `------------------------------------------`
                    ].join('\n');

                    const activarNotificacion = () => {
                        this.copiado = true;
                        setTimeout(() => this.copiado = false, 2500);
                    };

                    if (navigator.clipboard && window.isSecureContext) {
                        navigator.clipboard.writeText(texto)
                            .then(activarNotificacion)
                            .catch(() => this.fallbackCopiar(texto, activarNotificacion));
                    } else {
                        this.fallbackCopiar(texto, activarNotificacion);
                    }
                },

                fallbackCopiar(texto, callback) {
                    try {
                        const area = document.createElement('textarea');
                        area.value = texto;
                        area.style.position = 'fixed';
                        area.style.opacity = '0';
                        document.body.appendChild(area);
                        area.focus();
                        area.select();
                        document.execCommand('copy');
                        document.body.removeChild(area);
                        if (callback) callback();
                    } catch (err) {
                        console.warn('Portapapeles no disponible:', err);
                    }
                }
            }
        }

        // Registro de Service Worker para App Móvil
        if ('serviceWorker' in navigator) {
            window.addEventListener('load', () => {
                navigator.serviceWorker.register('./sw.js').catch(() => {});
            });
        }
