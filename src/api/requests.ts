import { apiClient } from './client'
import { ApiError, type Problem } from './problem'
import type { components } from './schema'

type Schemas = components['schemas']

export type FolderTree = Schemas['FolderTree']
export type FolderNode = Schemas['FolderNode']
export type Product = Schemas['Product']
export type ProductUnit = Schemas['ProductUnit']
export type ProductPage = Schemas['ProductPage']
export type PlaceOrderLine = Schemas['PlaceOrderLine']
export type OrderReference = Schemas['OrderReference']
export type OrderStatus = Schemas['OrderStatus']
export type OrderLine = Schemas['OrderLine']
export type Order = Schemas['Order']
export type OrderPage = Schemas['OrderPage']
export type ReportReference = Schemas['ReportReference']
export type { Problem }

interface ApiResult<T> {
  data?: T
  error?: unknown
  response: Response
}

function asProblem(error: unknown): Problem | undefined {
  return typeof error === 'object' && error !== null ? (error as Problem) : undefined
}

function unwrap<T>({ data, error, response }: ApiResult<T>): T {
  if (!response.ok || data === undefined) {
    throw new ApiError(response.status, asProblem(error))
  }
  return data
}

export async function listFolders(): Promise<FolderTree> {
  return unwrap(await apiClient.GET('/folders'))
}

export async function listFolderProducts(
  folderId: string,
  cursor?: string,
  limit?: number,
): Promise<ProductPage> {
  return unwrap(
    await apiClient.GET('/folders/{folderId}/products', {
      params: { path: { folderId }, query: { cursor, limit } },
    }),
  )
}

export async function getProduct(productId: string): Promise<Product> {
  return unwrap(await apiClient.GET('/products/{productId}', { params: { path: { productId } } }))
}

export async function placeOrder(lines: PlaceOrderLine[]): Promise<OrderReference> {
  return unwrap(await apiClient.POST('/orders', { body: { lines } }))
}

export async function listOrders(cursor?: string, limit?: number): Promise<OrderPage> {
  return unwrap(await apiClient.GET('/orders', { params: { query: { cursor, limit } } }))
}

export async function getOrder(orderId: string): Promise<Order> {
  return unwrap(await apiClient.GET('/orders/{orderId}', { params: { path: { orderId } } }))
}

export async function requestReport(from: string, to: string): Promise<ReportReference> {
  return unwrap(
    await apiClient.POST('/reports', { body: { reportType: 'sales-by-product', from, to } }),
  )
}
