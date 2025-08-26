from flask import Flask, request, jsonify
import mysql.connector

app = Flask(__name__)

# Conexión a MySQL
db = mysql.connector.connect(
    host="localhost",
    user="root",
    password="tu_contraseña",
    database="tienda_artesanal"
)

@app.route("/")
def home():
    return "Bienvenido a la Tienda Artesanal 🕯️🧼"

# Listar productos
@app.route("/productos", methods=["GET"])
def get_productos():
    cursor = db.cursor(dictionary=True)
    cursor.execute("SELECT * FROM Producto")
    productos = cursor.fetchall()
    return jsonify(productos)

# Insertar cliente
@app.route("/clientes", methods=["POST"])
def add_cliente():
    data = request.json
    cursor = db.cursor()
    sql = "INSERT INTO Cliente (nombre, apellido, email, telefono, direccion) VALUES (%s, %s, %s, %s, %s)"
    values = (data["nombre"], data["apellido"], data["email"], data["telefono"], data["direccion"])
    cursor.execute(sql, values)
    db.commit()
    return jsonify({"mensaje": "Cliente registrado con éxito"}), 201

if __name__ == "__main__":
    app.run(debug=True)
