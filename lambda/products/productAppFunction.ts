import { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import { Context } from "vm";
import { ProductRepository, Product } from "productsLayer/productRepository";
import { DynamoDB } from "aws-sdk";

const ddbClient = new DynamoDB.DocumentClient();
const tableName = process.env.PRODUCTS_DATABASE!;
const productRepository = new ProductRepository(ddbClient, tableName);




export async function handler(event: APIGatewayProxyEvent, context: Context): Promise<APIGatewayProxyResult> {

    const resourse = event.resource;
    const method = event.httpMethod;
    if (resourse === "/product") {
        if (method === 'GET') {
            const process = await productRepository.getAllProducts();
            return {
                statusCode: 200,
                body: JSON.stringify(process)
            }
        } else if (method === 'POST') {
            const product = JSON.parse(event.body!) as Product;
            const process = await productRepository.createProduct(product);
            try {
                return {
                    statusCode: 201,
                    body: JSON.stringify(process)
                }
            } catch (error) {
                return {
                    statusCode: 400,
                    body: JSON.stringify((<Error>error).message)
                }
            }

        }
    } else if (resourse === "/product/{id}") {
        const param = event.pathParameters!.id as string;
        if (method === 'GET') {
          try {
            const product = await productRepository.getProduct(param);
            return {
                statusCode: 200,
                body: JSON.stringify(product)
            }
        } catch (error) {
            return {
                statusCode: 404,
                body: JSON.stringify((<Error>error).message)
            }
        }
        } else if (method === 'PUT') {
          const param = event.pathParameters!.id as string
            const product = JSON.parse(event.body!) as Product
            try {
                const updatedProduct = await productRepository.updateProduct(param, product)
                return {
                    statusCode: 200,
                    body: JSON.stringify(updatedProduct)
                }
            } catch (ConditionalCheckFailedException) {
                return {
                    statusCode: 404,
                    body: JSON.stringify({ message: (<Error>ConditionalCheckFailedException).message })
                }
            }

        } else {
            const param = event.pathParameters!.id as string
            try {
                const deletedProduct = await productRepository.deleteProduct(param)
                return {
                    statusCode: 200,
                    body: JSON.stringify(deletedProduct)
                }
            } catch (erro) {
                return {
                    statusCode: 400,
                    body: JSON.stringify(
                        {
                            message: (<Error>erro).message
                        }
                    )
                }
            }
        }
    }

    return {
        statusCode: 400,
        body: JSON.stringify({
            message: "BAD REQUEST"
        })
    }
}