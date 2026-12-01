// Test suite para operaciones aritméticas (+, -, ×, ÷, =) en la Calculadora de IVA Chile

function crearCalculadoraConAritmetica() {
    return {
        modo: 'bruto',
        montoRaw: '',
        montoDisplay: '',
        valorPrevio: null,
        operador: null, // '+', '-', '*', '/'
        esperandoNuevoNumero: false,
        historialOperacion: '',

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
            if (this.esperandoNuevoNumero) {
                this.montoRaw = digito;
                this.esperandoNuevoNumero = false;
            } else {
                if (this.montoRaw === '0') {
                    this.montoRaw = digito;
                } else {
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
            if (this.montoRaw.includes(',')) return;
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
                // Hay una operación pendiente previa, resolverla primero (ej: 10 + 20 + 30)
                this.resolverAritmetica();
            } else {
                this.valorPrevio = valActual;
            }

            this.operador = op;
            const simbolo = op === '*' ? '×' : (op === '/' ? '÷' : op);
            this.historialOperacion = `${this.formatearNumero(this.valorPrevio)} ${simbolo}`;
            this.esperandoNuevoNumero = true;
        },

        resolverAritmetica() {
            if (this.operador === null || this.valorPrevio === null) {
                return;
            }

            const valActual = this.obtenerValorNumerico();
            let resultado = 0;
            const a = this.valorPrevio;
            const b = valActual;

            switch (this.operador) {
                case '+':
                    resultado = a + b;
                    break;
                case '-':
                    resultado = a - b;
                    break;
                case '*':
                    resultado = a * b;
                    break;
                case '/':
                    resultado = b !== 0 ? a / b : 0;
                    break;
            }

            // Redondear a 2 decimales para evitar problemas de coma flotante
            resultado = Math.round(resultado * 100) / 100;

            const simbolo = this.operador === '*' ? '×' : (this.operador === '/' ? '÷' : this.operador);
            this.historialOperacion = `${this.formatearNumero(a)} ${simbolo} ${this.formatearNumero(b)} =`;
            
            // Pasar resultado a montoRaw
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

        onInputManual(textoIngresado) {
            if (!textoIngresado) {
                this.limpiar();
                return;
            }
            let texto = String(textoIngresado).trim();
            if (texto.includes(',')) {
                const partes = texto.split(',');
                const enteroLimpio = partes[0].replace(/\D/g, '');
                const decimalLimpio = partes[1].replace(/\D/g, '').slice(0, 2);
                this.montoRaw = enteroLimpio + ',' + decimalLimpio;
            } else {
                this.montoRaw = texto.replace(/\D/g, '');
            }
            this.actualizarDesdeRaw();
        },

        obtenerValorNumerico() {
            if (!this.montoRaw) return 0;
            const formateado = this.montoRaw.replace(',', '.');
            return parseFloat(formateado) || 0;
        },

        formatearNumero(num) {
            if (num === null || num === undefined) return '0';
            if (num % 1 === 0) {
                return num.toLocaleString('es-CL');
            }
            return num.toLocaleString('es-CL', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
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
                this.totalExacto = val;
                this.netoExacto = val / 1.19;
                this.ivaExacto = this.totalExacto - this.netoExacto;
                this.netoSII = Math.round(this.netoExacto);
                this.totalSII = Math.round(val);
                this.ivaSII = this.totalSII - this.netoSII;
            } else {
                this.netoExacto = val;
                this.ivaExacto = val * 0.19;
                this.totalExacto = this.netoExacto + this.ivaExacto;
                this.netoSII = Math.round(val);
                this.ivaSII = Math.round(this.netoSII * 0.19);
                this.totalSII = this.netoSII + this.ivaSII;
            }
        }
    };
}

// PRUEBAS DE OPERACIONES
const tests = [];
function test(nombre, cond, extra) {
    tests.push({ nombre, ok: Boolean(cond), extra });
}

const calc = crearCalculadoraConAritmetica();

// 1. Suma simple: 10000 + 5000 = 15000
calc.limpiar();
'10000'.split('').forEach(d => calc.agregarDigito(d));
calc.ejecutarOperacion('+');
'5000'.split('').forEach(d => calc.agregarDigito(d));
calc.resolverAritmetica();
test('1. Suma 10000 + 5000 = 15000', calc.obtenerValorNumerico() === 15000, `val: ${calc.obtenerValorNumerico()}`);
test('2. Display suma 15.000', calc.montoDisplay === '15.000', `disp: ${calc.montoDisplay}`);
test('3. IVA tras suma (Bruto 15000 -> Total 15000)', calc.totalSII === 15000, `total: ${calc.totalSII}`);

// 4. Resta: 20000 - 5000 = 15000
calc.limpiar();
'20000'.split('').forEach(d => calc.agregarDigito(d));
calc.ejecutarOperacion('-');
'5000'.split('').forEach(d => calc.agregarDigito(d));
calc.resolverAritmetica();
test('4. Resta 20000 - 5000 = 15000', calc.obtenerValorNumerico() === 15000, `val: ${calc.obtenerValorNumerico()}`);

// 5. Multiplicación: 5000 * 3 = 15000
calc.limpiar();
'5000'.split('').forEach(d => calc.agregarDigito(d));
calc.ejecutarOperacion('*');
'3'.split('').forEach(d => calc.agregarDigito(d));
calc.resolverAritmetica();
test('5. Multiplicación 5000 * 3 = 15000', calc.obtenerValorNumerico() === 15000, `val: ${calc.obtenerValorNumerico()}`);

// 6. División: 30000 / 2 = 15000
calc.limpiar();
'30000'.split('').forEach(d => calc.agregarDigito(d));
calc.ejecutarOperacion('/');
'2'.split('').forEach(d => calc.agregarDigito(d));
calc.resolverAritmetica();
test('6. División 30000 / 2 = 15000', calc.obtenerValorNumerico() === 15000, `val: ${calc.obtenerValorNumerico()}`);

// 7. Encadenamiento de operaciones: 1000 + 2000 + 3000 = 6000
calc.limpiar();
'1000'.split('').forEach(d => calc.agregarDigito(d));
calc.ejecutarOperacion('+');
'2000'.split('').forEach(d => calc.agregarDigito(d));
calc.ejecutarOperacion('+');
test('7. Encadenado intermedio 3000', calc.obtenerValorNumerico() === 3000, `val: ${calc.obtenerValorNumerico()}`);
'3000'.split('').forEach(d => calc.agregarDigito(d));
calc.resolverAritmetica();
test('8. Encadenado final 6000', calc.obtenerValorNumerico() === 6000, `val: ${calc.obtenerValorNumerico()}`);

// 9. División por cero protegida
calc.limpiar();
'1000'.split('').forEach(d => calc.agregarDigito(d));
calc.ejecutarOperacion('/');
'0'.split('').forEach(d => calc.agregarDigito(d));
calc.resolverAritmetica();
test('9. División por cero retorna 0 sin romper', calc.obtenerValorNumerico() === 0, `val: ${calc.obtenerValorNumerico()}`);

// 10. Operación con decimales: 10,50 + 20,50 = 31
calc.limpiar();
'10'.split('').forEach(d => calc.agregarDigito(d));
calc.agregarComa();
'50'.split('').forEach(d => calc.agregarDigito(d));
calc.ejecutarOperacion('+');
'20'.split('').forEach(d => calc.agregarDigito(d));
calc.agregarComa();
'50'.split('').forEach(d => calc.agregarDigito(d));
calc.resolverAritmetica();
test('10. Suma con decimales 10,50 + 20,50 = 31', calc.obtenerValorNumerico() === 31, `val: ${calc.obtenerValorNumerico()}`);

console.log('--- TEST OPERACIONES ARITMÉTICAS ---');
let pass = 0;
tests.forEach(t => {
    if (t.ok) {
        pass++;
        console.log(`[PASS] ${t.nombre}`);
    } else {
        console.error(`[FAIL] ${t.nombre} - ${t.extra}`);
    }
});
console.log(`Total: ${pass} de ${tests.length} pruebas pasadas.`);
