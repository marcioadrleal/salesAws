import { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import { Context } from "vm";
import { CustomerRepository , Customer } from "customersLayer/customerRepository";

const ddbClient = new DynamoDB.DocumentClient();
const tableName = process.env.PRODUCTS_DATABASE!;
const customerRepository = new CustomerRepository(ddbClient, tableName);
import { DynamoDB } from "aws-sdk";

export async function handler(event: APIGatewayProxyEvent, context: Context): Promise<APIGatewayProxyResult> {
    
    const resourse = event.resource;
    const method = event.httpMethod;
    if (resourse === "/customer") {
            if (method === 'GET') {
                const process = await customerRepository.getAllCustomers();
                return {
                    statusCode: 200,
                    body: JSON.stringify(process)
                }
            } else if (method === 'POST') {
                const customer = JSON.parse(event.body!) as Customer;
                const process = await customerRepository.createCustomer(customer)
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
        } else if (resourse === "/customer/{id}") {
            const param = event.pathParameters!.id as string;
            if (method === 'GET') {
              try {
                const customer = await customerRepository.getCustomer(param);
                return {
                    statusCode: 200,
                    body: JSON.stringify(customer)
                }
            } catch (error) {
                return {
                    statusCode: 404,
                    body: JSON.stringify((<Error>error).message)
                }
            }
            } else if (method === 'PUT') {
              const param = event.pathParameters!.id as string
                const customer = JSON.parse(event.body!) as Customer
                try {
                    const updatedProduct = await customerRepository.updateCustomer(param, customer);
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
                    const deletedCustomer = await customerRepository.deleteCustomer(param)
                    return {
                        statusCode: 200,
                        body: JSON.stringify(deletedCustomer)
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