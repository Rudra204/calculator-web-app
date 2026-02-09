class FlaskCalculator {
    constructor(previousOperandElement, currentOperandElement) {
        this.previousOperandElement = previousOperandElement;
        this.currentOperandElement = currentOperandElement;
        this.clear();
    }

    clear() {
        this.currentOperand = '0';
        this.previousOperand = '';
        this.operation = undefined;
        this.shouldResetScreen = false;
    }

    delete() {
        if (this.currentOperand === '0') return;
        if (this.currentOperand.length === 1) {
            this.currentOperand = '0';
        } else {
            this.currentOperand = this.currentOperand.slice(0, -1);
        }
    }

    appendNumber(number) {
        if (number === '.' && this.currentOperand.includes('.')) return;
        if (this.shouldResetScreen) {
            this.currentOperand = number === '.' ? '0.' : number;
            this.shouldResetScreen = false;
            return;
        }
        if (this.currentOperand === '0' && number !== '.') {
            this.currentOperand = number;
        } else {
            this.currentOperand += number;
        }
    }

    chooseOperation(operation) {
        if (this.currentOperand === '') return;
        if (this.previousOperand !== '') {
            this.compute();
        }
        this.operation = operation;
        this.previousOperand = this.currentOperand;
        this.shouldResetScreen = true;
    }

    async compute() {
        const prev = parseFloat(this.previousOperand);
        const current = parseFloat(this.currentOperand);
        
        if (isNaN(prev) || isNaN(current)) return;
        
        let operationName;
        switch (this.operation) {
            case '+':
                operationName = 'add';
                break;
            case '-':
                operationName = 'subtract';
                break;
            case '*':
                operationName = 'multiply';
                break;
            case '/':
                operationName = 'divide';
                break;
            default:
                return;
        }
        
        // Call Flask backend for calculation
        try {
            showLoading(true);
            const result = await this.callFlaskAPI(prev, current, operationName);
            this.currentOperand = result.toString();
            this.operation = undefined;
            this.previousOperand = '';
            this.shouldResetScreen = true;
            updateServerStatus(true);
        } catch (error) {
            showError(error.message);
            updateServerStatus(false);
            this.clear();
        } finally {
            showLoading(false);
        }
    }

    async percentage() {
        const current = parseFloat(this.currentOperand);
        if (isNaN(current)) return;
        
        try {
            showLoading(true);
            const result = await this.callFlaskAPI(current, 0, 'percentage');
            this.currentOperand = result.toString();
            this.updateDisplay();
            updateServerStatus(true);
        } catch (error) {
            showError(error.message);
            updateServerStatus(false);
        } finally {
            showLoading(false);
        }
    }

    async callFlaskAPI(num1, num2, operation) {
        const response = await fetch('/calculate', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                num1: num1,
                num2: num2,
                operation: operation
            })
        });

        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.error || 'Calculation failed');
        }
        
        return data.result;
    }

    getDisplayNumber(number) {
        const stringNumber = number.toString();
        const integerDigits = parseFloat(stringNumber.split('.')[0]);
        const decimalDigits = stringNumber.split('.')[1];
        let integerDisplay;
        
        if (isNaN(integerDigits)) {
            integerDisplay = '';
        } else {
            integerDisplay = integerDigits.toLocaleString('en', {
                maximumFractionDigits: 0
            });
        }
        
        if (decimalDigits != null) {
            return `${integerDisplay}.${decimalDigits}`;
        } else {
            return integerDisplay;
        }
    }

    updateDisplay() {
        this.currentOperandElement.textContent = this.getDisplayNumber(this.currentOperand);
        if (this.operation != null) {
            const operatorSymbol = this.getOperatorSymbol(this.operation);
            this.previousOperandElement.textContent = 
                `${this.getDisplayNumber(this.previousOperand)} ${operatorSymbol}`;
        } else {
            this.previousOperandElement.textContent = '';
        }
    }

    getOperatorSymbol(operation) {
        switch (operation) {
            case '+': return '+';
            case '-': return '−';
            case '*': return '×';
            case '/': return '÷';
            default: return '';
        }
    }
}

// Initialize calculator
const previousOperandElement = document.querySelector('.previous-operand');
const currentOperandElement = document.querySelector('.current-operand');
const calculator = new FlaskCalculator(previousOperandElement, currentOperandElement);

// Number buttons
document.querySelectorAll('[data-number]').forEach(button => {
    button.addEventListener('click', () => {
        calculator.appendNumber(button.dataset.number);
        calculator.updateDisplay();
        addPressAnimation(button);
    });
});

// Operator buttons
document.querySelectorAll('[data-operator]').forEach(button => {
    button.addEventListener('click', () => {
        calculator.chooseOperation(button.dataset.operator);
        calculator.updateDisplay();
        addPressAnimation(button);
        highlightOperator(button);
    });
});

// Action buttons
document.querySelectorAll('[data-action]').forEach(button => {
    button.addEventListener('click', async () => {
        const action = button.dataset.action;
        switch (action) {
            case 'clear':
                calculator.clear();
                removeError();
                break;
            case 'delete':
                calculator.delete();
                break;
            case 'equals':
                await calculator.compute();
                clearOperatorHighlight();
                calculator.updateDisplay();
                return;
            case 'percentage':
                await calculator.percentage();
                return;
        }
        calculator.updateDisplay();
        addPressAnimation(button);
    });
});

// Keyboard support
document.addEventListener('keydown', async (e) => {
    if (e.key >= '0' && e.key <= '9' || e.key === '.') {
        calculator.appendNumber(e.key);
        calculator.updateDisplay();
    } else if (e.key === '+' || e.key === '-' || e.key === '*' || e.key === '/') {
        calculator.chooseOperation(e.key);
        calculator.updateDisplay();
    } else if (e.key === 'Enter' || e.key === '=') {
        e.preventDefault();
        await calculator.compute();
        calculator.updateDisplay();
        clearOperatorHighlight();
    } else if (e.key === 'Escape') {
        calculator.clear();
        calculator.updateDisplay();
        removeError();
    } else if (e.key === 'Backspace') {
        calculator.delete();
        calculator.updateDisplay();
    } else if (e.key === '%') {
        await calculator.percentage();
    }
});

// Helper functions
function addPressAnimation(button) {
    button.classList.add('pressed');
    setTimeout(() => button.classList.remove('pressed'), 100);
}

function highlightOperator(button) {
    clearOperatorHighlight();
    button.classList.add('active');
}

function clearOperatorHighlight() {
    document.querySelectorAll('[data-operator]').forEach(btn => {
        btn.classList.remove('active');
    });
}

function showLoading(show) {
    const equalsBtn = document.querySelector('[data-action="equals"]');
    if (show) {
        equalsBtn.classList.add('loading');
        equalsBtn.disabled = true;
    } else {
        equalsBtn.classList.remove('loading');
        equalsBtn.disabled = false;
    }
}

function showError(message) {
    removeError();
    const calculator = document.querySelector('.calculator');
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.textContent = message;
    calculator.appendChild(errorDiv);
    
    setTimeout(removeError, 3000);
}

function removeError() {
    const errorMsg = document.querySelector('.error-message');
    if (errorMsg) {
        errorMsg.remove();
    }
}

function updateServerStatus(connected) {
    const indicator = document.querySelector('.status-indicator');
    const statusText = document.querySelector('.status-text');
    
    if (connected) {
        indicator.classList.remove('error');
        statusText.textContent = 'Connected to Flask Server';
    } else {
        indicator.classList.add('error');
        statusText.textContent = 'Server Connection Error';
    }
}

// Initialize display
calculator.updateDisplay();

// Check server connection on load
fetch('/calculate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ num1: 0, num2: 0, operation: 'add' })
})
.then(() => updateServerStatus(true))
.catch(() => updateServerStatus(false));
