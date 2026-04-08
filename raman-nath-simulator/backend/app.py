from flask import Flask, request, jsonify
from flask_cors import CORS
from physics import compute_all_physics

app = Flask(__name__)
CORS(app)

@app.route('/api/physics', methods=['POST'])
def api_physics():
    data = request.get_json()
    freq = float(data.get('freq', 40))
    amp = float(data.get('amp', 0.5))
    lambda_nm = float(data.get('lambda_nm', 532))
    regime = data.get('regime', 'raman-nath')
    result = compute_all_physics(freq, amp, lambda_nm, regime)
    return jsonify(result)

@app.route('/api/health', methods=['GET'])
def api_health():
    return jsonify({"status": "ok"})

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
