from flask import Flask, render_template, request, jsonify

app = Flask(__name__)

@app.route('/')
def index():
    """Render the calculator page"""
    return render_template('calculator.html')

@app.route('/calculate', methods=['POST'])
def calculate():
    """Perform calculation based on the operation"""
    try:
        data = request.get_json()
        num1 = float(data.get('num1', 0))
        num2 = float(data.get('num2', 0))
        operation = data.get('operation')
        
        result = None
        
        if operation == 'add':
            result = num1 + num2
        elif operation == 'subtract':
            result = num1 - num2
        elif operation == 'multiply':
            result = num1 * num2
        elif operation == 'divide':
            if num2 == 0:
                return jsonify({'error': 'Cannot divide by zero'}), 400
            result = num1 / num2
        elif operation == 'percentage':
            result = num1 / 100
        else:
            return jsonify({'error': 'Invalid operation'}), 400
        
        # Round to avoid floating point precision issues
        result = round(result, 8)
        
        return jsonify({'result': result})
    
    except ValueError:
        return jsonify({'error': 'Invalid number format'}), 400
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/history', methods=['GET'])
def get_history():
    """Get calculation history (placeholder for future enhancement)"""
    # This can be expanded to store history in a database
    return jsonify({'history': []})

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
