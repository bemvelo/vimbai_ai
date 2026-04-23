from flask import Flask, render_template, request, jsonify
from random import randint

app = Flask(__name__)
ZIG_RATE = 28.4


def gen_escrow_id() -> str:
    return f"VB-2025-{randint(100000, 999999)}"


@app.route('/')
def index():
    return render_template('index.html')


@app.route('/api/escrow', methods=['POST'])
def create_escrow():
    data = request.get_json(silent=True) or {}
    buyer = data.get('buyerName', '').strip()
    seller = data.get('sellerName', '').strip()
    usd = float(data.get('amountUSD') or 0)

    if not buyer or not seller or usd <= 0:
        return jsonify({'error': 'Please fill in all fields first.'}), 400

    escrow_id = gen_escrow_id()
    return jsonify({
        'escrowId': escrow_id,
        'buyerName': buyer,
        'sellerName': seller,
        'amountUSD': round(usd, 2),
        'amountZIG': round(usd * ZIG_RATE),
        'payMethod': data.get('payMethod', 'ecocash'),
        'phone': data.get('phone', ''),
        'rate': ZIG_RATE,
        'message': 'Escrow created successfully.'
    })


@app.route('/api/rate', methods=['GET'])
def get_rate():
    return jsonify({'rate': ZIG_RATE})


if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
