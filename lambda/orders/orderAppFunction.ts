import { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import { Context } from "vm";
import { DynamoDB } from "aws-sdk";
import { CustomerRepository } from "customersLayer/customerRepository";
import { ProductRepository } from "productsLayer/productRepository";
import { OrderRepository, Order } from "ordersLayer/orderRepository";
import { SQS } from "aws-sdk";

const ddbClient = new DynamoDB.DocumentClient();
const orderTableName = process.env.ORDERS_DATABASE!;
const productTableName = process.env.PRODUCTS_DATABASE!;
const customerTableName = process.env.CUSTOMER_DATABASE!;
const queueUrl = process.env.ORDER_QUEUE_URL!;

const customerRepository = new CustomerRepository(ddbClient, customerTableName);
const productRepository = new ProductRepository(ddbClient, productTableName);
const orderRepository = new OrderRepository(ddbClient, orderTableName);



export async function handler(event: APIGatewayProxyEvent, context: Context): Promise<APIGatewayProxyResult> {

    const sqs = new SQS();
    const resourse = event.resource;
    const method = event.httpMethod;
    if (resourse === "/order") {
        if (method === 'GET') {
            const process = await orderRepository.getAllOrders();
            return {
                statusCode: 200,
                body: JSON.stringify(process)
            }
        } else if (method === 'POST') {
            const order = JSON.parse(event.body!) as Order;
            const product = await customerRepository.getCustomer(order.custumerId);
            if (!product) {
                return {
                    statusCode: 400,
                    body: JSON.stringify({
                        message: "Product not found"
                    })
                }
            }


            for (const item of order.itens) {
                const product = await productRepository.getProduct(item.productId);

                if (!product) {
                    return {
                        statusCode: 400,
                        body: JSON.stringify({
                            message: `Product not found: ${item.productId}`
                        })
                    };

                }
            }

            const process = await orderRepository.createOrder(order);
            await sqs.sendMessage({
                QueueUrl: queueUrl,
                MessageBody: JSON.stringify(process)
            }).promise();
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
    } else if (resourse === "/order/{id}") {
        const param = event.pathParameters!.id as string;
        if (method === 'GET') {
            try {
                const order = await orderRepository.getOrder(param);
                return {
                    statusCode: 200,
                    body: JSON.stringify(order)
                }
            } catch (error) {
                return {
                    statusCode: 404,
                    body: JSON.stringify((<Error>error).message)
                }
            }
        } else if (method === 'DELETE') {
            const param = event.pathParameters!.id as string
            try {
                const deletedOrder = await orderRepository.deleteOrder(param);
                return {
                    statusCode: 200,
                    body: JSON.stringify(deletedOrder)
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