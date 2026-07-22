import json
import uuid
import boto3
from decimal import Decimal
from datetime import datetime

# ==========================================
# CONFIGURACIÓN
# ==========================================

TABLE_NAME = "InventarioProductos"

dynamodb = boto3.resource("dynamodb")
tabla = dynamodb.Table(TABLE_NAME)

# ==========================================
# CONVERTIR Decimal A JSON
# ==========================================

class DecimalEncoder(json.JSONEncoder):
    def default(self, obj):
        if isinstance(obj, Decimal):
            return float(obj)
        return super().default(obj)

# ==========================================
# RESPUESTA HTTP
# ==========================================

def response(status, body):

    return {

        "statusCode": status,

        "headers":{

            "Access-Control-Allow-Origin":"*",
            "Access-Control-Allow-Headers":"*",
            "Access-Control-Allow-Methods":"GET,POST,PUT,DELETE,OPTIONS",
            "Content-Type":"application/json"

        },

        "body":json.dumps(body, cls=DecimalEncoder)

    }

# ==========================================
# LAMBDA PRINCIPAL
# ==========================================

def lambda_handler(event, context):

    metodo = event.get("httpMethod")

    path = event.get("pathParameters")

    try:

        if metodo == "GET":

            if path:

                return obtener_producto(path["id"])

            return listar_productos()

        elif metodo == "POST":

            return registrar_producto(event)

        elif metodo == "PUT":

            return actualizar_producto(event, path["id"])

        elif metodo == "DELETE":

            return eliminar_producto(path["id"])

        elif metodo == "OPTIONS":

            return response(200,{})

        return response(400,{

            "mensaje":"Método no permitido"

        })

    except Exception as e:

        return response(500,{

            "mensaje":str(e)

        })

# ==========================================
# LISTAR PRODUCTOS
# ==========================================

def listar_productos():

    datos = tabla.scan()

    return response(200,datos["Items"])

# ==========================================
# OBTENER PRODUCTO
# ==========================================

def obtener_producto(id_producto):

    datos = tabla.get_item(

        Key={

            "idProducto":id_producto

        }

    )

    if "Item" not in datos:

        return response(404,{

            "mensaje":"Producto no encontrado"

        })

    return response(200,datos["Item"])

# ==========================================
# REGISTRAR
# ==========================================

def registrar_producto(event):

    datos = json.loads(event["body"])

    id_producto = str(uuid.uuid4())

    producto = {

        "idProducto":id_producto,

        "nombre":datos["nombre"],

        "categoria":datos["categoria"],

        "marca":datos["marca"],

        "precio":Decimal(str(datos["precio"])),

        "stock":int(datos["stock"]),

        "descripcion":datos["descripcion"],

        "fechaRegistro":datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    }

    tabla.put_item(Item=producto)

    return response(201,{

        "mensaje":"Producto registrado",

        "idProducto":id_producto

    })

# ==========================================
# ACTUALIZAR
# ==========================================

def actualizar_producto(event,id_producto):

    datos = json.loads(event["body"])


    existe = tabla.get_item(

        Key={
            "idProducto":id_producto
        }

    )


    if "Item" not in existe:

        return response(404,{
            "mensaje":"Producto no encontrado"
        })


    tabla.update_item(

        Key={
            "idProducto":id_producto
        },


        UpdateExpression="""

        SET

        nombre=:n,
        categoria=:c,
        marca=:m,
        precio=:p,
        stock=:s,
        descripcion=:d

        """,


        ExpressionAttributeValues={

            ":n":datos["nombre"],
            ":c":datos["categoria"],
            ":m":datos["marca"],
            ":p":Decimal(str(datos["precio"])),
            ":s":int(datos["stock"]),
            ":d":datos["descripcion"]

        }

    )


    return response(200,{

        "mensaje":"Producto actualizado correctamente"

    })
# ==========================================
# ELIMINAR
# ==========================================

def eliminar_producto(id_producto):

    existe = tabla.get_item(

        Key={

            "idProducto":id_producto

        }

    )

    if "Item" not in existe:

        return response(404,{

            "mensaje":"Producto no encontrado"

        })

    tabla.delete_item(

        Key={

            "idProducto":id_producto

        }

    )

    return response(200,{

        "mensaje":"Producto eliminado"

    })
    