# Calculator Web App

A beautiful, modern calculator with two versions:
1. **Static Version** - Vanilla JavaScript (index.html)
2. **Flask Version** - Python Flask backend with API (app.py)

## Features

- ✨ Clean, modern UI with gradient design
- 🧮 Basic arithmetic operations (addition, subtraction, multiplication, division)
- 🔢 Decimal number support
- 📊 Percentage calculations
- ⌨️ Full keyboard support
- 📱 Responsive design for mobile and desktop
- 🎨 Smooth animations and visual feedback

## How to Use

### With Mouse/Touch
- Click number buttons to input numbers
- Click operator buttons (+, −, ×, ÷) to perform operations
- Click = to calculate the result
- Click AC to clear everything
- Click DEL to delete the last digit
- Click % to convert to percentage

### With Keyboard
- `0-9` - Input numbers
- `.` - Decimal point
- `+`, `-`, `*`, `/` - Operators
- `Enter` or `=` - Calculate result
- `Escape` - Clear (AC)
- `Backspace` - Delete last digit
- `%` - Percentage

## Installation

### Option 1: Static Version (No Installation Required)

Simply open `index.html` in your web browser:

```bash
open index.html
```

### Option 2: Flask Version (Python Backend)

1. **Install Python dependencies:**

```bash
pip install -r requirements.txt
```

2. **Run the Flask app:**

```bash
python app.py
```

3. **Open in browser:**

Navigate to `http://localhost:5000` in your web browser.

The Flask version performs calculations on the server side and demonstrates backend integration.

## Project Structure

### Static Version
- `index.html` - Main HTML structure
- `styles.css` - CSS styling and animations
- `script.js` - Client-side calculator logic

### Flask Version
- `app.py` - Flask backend server with calculation API
- `templates/calculator.html` - HTML template for Flask app
- `static/css/style.css` - Enhanced CSS styling
- `static/js/calculator.js` - JavaScript with Flask API integration
- `requirements.txt` - Python dependencies

## API Endpoints (Flask Version)

### POST `/calculate`
Performs mathematical calculations on the server.

**Request Body:**
```json
{
  "num1": 10,
  "num2": 5,
  "operation": "add"  // Options: add, subtract, multiply, divide, percentage
}
```

**Response:**
```json
{
  "result": 15
}
```

## Browser Support

Works on all modern browsers including:
- Chrome
- Firefox
- Safari
- Edge

## License

MIT License - feel free to use this project however you'd like!
