// Test suite para verificar la lógica de la Calculadora de IVA Chile (20 pruebas)

function crearCalculadora() {
    return {
        modo: 'bruto', // 'bruto' o 'neto'
        mostrarDecimales: false,
        montoRaw: '', // Solo almacena dígitos puros y como máximo una coma: ej "17850" o "17850,5"
        montoDisplay: '',

        netoSII: 0,
        ivaSII: 0,
        totalSII: 0,

        netoExacto: 0,
        ivaExacto: 0,
        totalExacto: 0,

        setModo(nuevoModo) {
            this.modo = nuevoModo;
            this.calcular();
        },

        agregarDigito(digito) {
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
            this.actualizarDesdeRaw();
        },

        agregarComa() {
            if (this.montoRaw.includes(',')) return;
            if (!this.montoRaw) {
                this.montoRaw = '0,';
            } else {
                this.montoRaw += ',';
            }
            this.actualizarDesdeRaw();
        },

        agregarCeros(ceros) {
            if (!this.montoRaw || this.montoRaw === '0') return;
            if (this.montoRaw.includes(',')) return;
            if (this.montoRaw.length + ceros.length > 14) return;
            this.montoRaw += ceros;
            this.actualizarDesdeRaw();
        },

        borrarDigito() {
            this.montoRaw = this.montoRaw.slice(0, -1);
            this.actualizarDesdeRaw();
        },

        limpiar() {
            this.montoRaw = '';
            this.montoDisplay = '';
            this.netoSII = 0;
            this.ivaSII = 0;
            this.totalSII = 0;
            this.netoExacto = 0;
            this.ivaExacto = 0;
            this.totalExacto = 0;
        },

        modoRapido100k(cantidad) {
            const actual = this.obtenerValorNumerico() || 0;
            const nuevo = Math.round(actual + cantidad);
            this.montoRaw = nuevo.toString();
            this.actualizarDesdeRaw();
        },

        // CORRECCIÓN CRÍTICA DE onInputManual:
        // No reemplazar '.' por ',' ciegamente porque '.' es el separador de miles chileno!
        onInputManual(textoIngresado) {
            if (!textoIngresado) {
                this.limpiar();
                return;
            }

            let texto = textoIngresado.trim();

            // Si contiene coma explícita (decimal chileno):
            if (texto.includes(',')) {
                const partes = texto.split(',');
                // La parte entera limpia de cualquier punto de miles
                const enteroLimpio = partes[0].replace(/\D/g, '');
                // La parte decimal limpia (máximo 2 dígitos)
                const decimalLimpio = partes[1].replace(/\D/g, '').slice(0, 2);
                this.montoRaw = enteroLimpio + (texto.includes(',') ? ',' + decimalLimpio : '');
            } else {
                // No tiene coma. Quitar cualquier carácter no numérico (incluidos puntos de miles)
                // Esto asegura que "17.850" se interprete como 17850 y NO como 17,850!
                const soloDigitos = texto.replace(/\D/g, '');
                this.montoRaw = soloDigitos;
            }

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

            // Formatear visualmente con separadores de miles es-CL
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
                // Modo Bruto (Total con IVA incluido)
                this.totalExacto = val;
                this.netoExacto = val / 1.19;
                this.ivaExacto = this.totalExacto - this.netoExacto;

                // Regla oficial SII (Art. 21 Ley 18.267):
                this.netoSII = Math.round(this.netoExacto);
                this.totalSII = Math.round(val);
                // Cuadratura legal perfecta del SII: Total = Neto + IVA
                this.ivaSII = this.totalSII - this.netoSII;
            } else {
                // Modo Neto (Sin IVA)
                this.netoExacto = val;
                this.ivaExacto = val * 0.19;
                this.totalExacto = this.netoExacto + this.ivaExacto;

                // Regla oficial SII (Art. 21 Ley 18.267):
                this.netoSII = Math.round(val);
                this.ivaSII = Math.round(this.netoSII * 0.19);
                this.totalSII = this.netoSII + this.ivaSII;
            }
        }
    };
}

// EJECUCIÓN DE LAS 20 PRUEBAS
const pruebas = [];

function assert(nombre, condicion, detalle) {
    pruebas.push({ nombre, ok: Boolean(condicion), detalle });
}

const c = crearCalculadora();

// Prueba 1: Ingreso de 17.850 con teclado (sin que salga ninguna coma errónea)
c.limpiar();
['1','7','8','5','0'].forEach(d => c.agregarDigito(d));
assert('Prueba 1: Teclado 17850 montoRaw', c.montoRaw === '17850', `montoRaw es ${c.montoRaw}`);
assert('Prueba 2: Teclado 17850 montoDisplay', c.montoDisplay === '17.850', `montoDisplay es ${c.montoDisplay}`);
assert('Prueba 3: Teclado 17850 Bruto -> Neto SII', c.netoSII === 15000, `netoSII es ${c.netoSII}`);
assert('Prueba 4: Teclado 17850 Bruto -> IVA SII', c.ivaSII === 2850, `ivaSII es ${c.ivaSII}`);
assert('Prueba 5: Teclado 17850 Bruto -> Total SII', c.totalSII === 17850, `totalSII es ${c.totalSII}`);

// Prueba 6: Cuadratura perfecta SII (Total === Neto + IVA) en 17850
assert('Prueba 6: Cuadratura SII 17850', c.totalSII === c.netoSII + c.ivaSII, `${c.totalSII} === ${c.netoSII} + ${c.ivaSII}`);

// Prueba 7: Entrada manual con puntos de miles "17.850" (el bug reportado!)
c.limpiar();
c.onInputManual('17.850');
assert('Prueba 7: onInputManual "17.850" no introduce coma', !c.montoRaw.includes(','), `montoRaw: ${c.montoRaw}`);
assert('Prueba 8: onInputManual "17.850" valor correcto 17850', c.obtenerValorNumerico() === 17850, `valor: ${c.obtenerValorNumerico()}`);
assert('Prueba 9: onInputManual "17.850" display formateado', c.montoDisplay === '17.850', `display: ${c.montoDisplay}`);

// Prueba 10: Modo Neto con 10000
c.limpiar();
c.setModo('neto');
['1','0','0','0','0'].forEach(d => c.agregarDigito(d));
assert('Prueba 10: Modo Neto 10000 -> Neto', c.netoSII === 10000, `neto: ${c.netoSII}`);
assert('Prueba 11: Modo Neto 10000 -> IVA 19%', c.ivaSII === 1900, `iva: ${c.ivaSII}`);
assert('Prueba 12: Modo Neto 10000 -> Total', c.totalSII === 11900, `total: ${c.totalSII}`);

// Prueba 13: Cálculo con $100.000 Bruto (redondeo oficial SII Art. 21 Ley 18.267)
// 100000 / 1.19 = 84033.6134... -> redondeo SII: 84034
// IVA SII por cuadratura: 100000 - 84034 = 15966
c.limpiar();
c.setModo('bruto');
c.onInputManual('100000');
assert('Prueba 13: 100.000 Bruto -> Neto 84034', c.netoSII === 84034, `neto: ${c.netoSII}`);
assert('Prueba 14: 100.000 Bruto -> IVA 15966', c.ivaSII === 15966, `iva: ${c.ivaSII}`);
assert('Prueba 15: 100.000 Bruto -> Cuadratura Total', c.totalSII === c.netoSII + c.ivaSII && c.totalSII === 100000, `total: ${c.totalSII}`);

// Prueba 16: Entrada voluntaria con coma decimal (ej: 10,50)
c.limpiar();
c.setModo('neto');
c.agregarDigito('1');
c.agregarDigito('0');
c.agregarComa();
c.agregarDigito('5');
assert('Prueba 16: Decimal explícito 10,5', c.montoRaw === '10,5', `montoRaw: ${c.montoRaw}`);
assert('Prueba 17: Decimal valor numérico 10.5', c.obtenerValorNumerico() === 10.5, `val: ${c.obtenerValorNumerico()}`);
// 10.5 neto * 0.19 = 1.995 -> round 2 IVA
assert('Prueba 18: Decimal IVA redondeado SII', c.ivaSII === 2, `ivaSII: ${c.ivaSII}`);

// Prueba 19: Botón Borrar (Backspace)
c.borrarDigito(); // quita el 5
assert('Prueba 19: Borrar dígito deja 10,', c.montoRaw === '10,', `montoRaw: ${c.montoRaw}`);
c.borrarDigito(); // quita la coma
assert('Prueba 20: Borrar coma deja 10', c.montoRaw === '10' && c.obtenerValorNumerico() === 10, `montoRaw: ${c.montoRaw}`);

console.log('--- RESULTADOS DE LAS 20 PRUEBAS ---');
let exitosas = 0;
pruebas.forEach(p => {
    if (p.ok) {
        exitosas++;
        console.log(`[PASS] ${p.nombre}`);
    } else {
        console.error(`[FAIL] ${p.nombre} - ${p.detalle}`);
    }
});
console.log(`Total: ${exitosas} de ${pruebas.length} pruebas exitosas.`);
