export type RichText = readonly (string | { readonly strong: string })[];

const CART_FULL =
  'Your cart has 100 lines, the most one order can hold. Place this order or remove a line to add more.';

export const endWithFullStop = (text: string): string =>
  /[.!?]$/.test(text.trimEnd()) ? text : `${text}.`;

const pluralize = (count: number, one: string, many: string): string =>
  count === 1 ? one : many;

export const messages = {
  common: {
    appName: 'Larder',
    tryAgain: 'Try again',
    loading: 'Loading…',
    browseCatalog: 'Browse catalog',
    backToCatalog: 'Back to catalog',
    genericError: 'Something went wrong. Try again.',
    breadcrumbSeparator: '›',
    arrowBack: '←',
    footer: (supplier: string) => `Larder · ${supplier}`,
    wholesaleTagline: (supplier: string) => `Wholesale ordering for ${supplier} customers`,
    secureSignInNote: "You'll go to a secure sign-in page and come back here when you're done.",
    linesCount: (n: number) => `${n} ${pluralize(n, 'line', 'lines')}`,
  },

  header: {
    brandAriaLabel: 'Larder, go to catalog',
    mainNavAriaLabel: 'Main',
    navCatalog: 'Catalog',
    navOrders: 'Orders',
    navReports: 'Reports',
    navNotifications: 'Notifications',
    cart: 'Cart',
    cartEmptyLabel: 'Cart, empty',
    cartBadgeLabel: (n: number) => `Cart, ${n} ${pluralize(n, 'line', 'lines')}`,
    signOut: 'Sign out',
  },

  signIn: {
    signIn: 'Sign in',
  },

  sessionExpired: {
    lead: 'Your session has expired.',
    body: 'Please sign in again to continue.',
    signInAgain: 'Sign in again',
  },

  unknownClient: {
    title: "Your account isn't set up yet",
    body: "You're signed in, but your account isn't set up as a customer of this supplier yet. Contact the supplier to get access.",
  },

  configError: {
    title: "Sign-in isn't configured",
    body: "Sign-in isn't configured for this app. Contact the supplier or try again later.",
  },

  devSignIn: {
    heading: 'Development sign-in',
    cognitoSubLabel: 'Cognito user sub',
    helper: 'For development only. This form is not available in production.',
    submit: 'Sign in',
  },

  catalog: {
    sidebarTitle: 'Catalog',
    foldersAriaLabel: 'Catalog folders',
    breadcrumbAriaLabel: 'Breadcrumb',
    buyAsAriaLabel: 'Buy as',
    quantityLabel: 'Quantity',
    addToCart: 'Add to cart',
    loadMore: 'Load more',
    loadingMore: 'Loading…',
  },

  product: {
    breadcrumbCatalog: 'Catalog',
    inFolderPrefix: 'In',
    addToCartAriaLabel: 'Add to cart',
    buyAs: 'Buy as',
    quantityLabel: 'Quantity',
    lineTotal: 'Line total',
    quantityHelper: 'Decimals allowed, up to 3 places.',
    addToCart: 'Add to cart',
    addedToCart: 'Added to cart.',
    viewCart: 'View cart',
    lineTotalUnavailable: '-',
    notFoundTitle: 'Product not found',
    notFoundBody: 'It may have been removed from the catalog.',
    loadErrorTitle: "Couldn't load this product",
    loadErrorBody: 'Check your connection and try again.',
  },

  cart: {
    title: 'Cart',
    linesSummary: (n: number) => `${n} ${pluralize(n, 'line', 'lines')} · up to 100`,
    columnProduct: 'Product',
    columnUnit: 'Unit',
    columnQuantity: 'Quantity',
    columnUnitPrice: 'Unit price',
    columnLineTotal: 'Line total',
    columnRemove: 'Remove',
    quantityOf: (productName: string) => `Quantity of ${productName}`,
    removeLine: (productName: string) => `Remove ${productName}`,
    continueShopping: '← Continue shopping',
    reviewNote: "The supplier reviews each order. You'll get the result by email.",
    orderTotal: 'Order total',
    placeOrder: 'Place order',
    placingOrder: 'Placing order…',
    fixQuantities: 'Fix the highlighted quantities to place the order.',
    emptyTitle: 'Your cart is empty',
    emptyBody: 'Add products from the catalog to start an order.',
    placeFailedLead: "Your order wasn't sent.",
    placeFailedDetail: (detail: string) => endWithFullStop(detail),
    placeFailedBody: 'Your cart is unchanged. Try placing it again.',
  },

  orderPlaced: {
    title: 'Order sent for review',
    lead: (shortId: string, supplier: string): RichText => [
      'Order ',
      { strong: `#${shortId}` },
      ` is with ${supplier}. It is `,
      { strong: 'not confirmed yet' },
      ': the supplier will accept or reject it.',
    ],
    totalLabel: (total: string) => `Total ${total}`,
    whatNext: 'What happens next',
    nextEmail: [
      "You'll get an ",
      { strong: 'email' },
      ' when the order is accepted or rejected.',
    ] as RichText,
    nextOrders: [
      'The result also shows in ',
      { strong: 'Orders' },
      '. Until then the order stays Pending.',
    ] as RichText,
    goToOrders: 'Go to orders',
    backToCatalog: 'Back to catalog',
  },

  orders: {
    title: 'Orders',
    sortNote: 'Newest first',
    columnOrder: 'Order',
    columnDate: 'Date',
    columnStatus: 'Status',
    columnTotal: 'Total',
    orderNumber: (shortId: string) => `#${shortId}`,
    loadMore: 'Load more',
    loadingMore: 'Loading…',
  },

  orderDetails: {
    title: (shortId: string) => `Order #${shortId}`,
    allOrders: '← All orders',
    placed: 'Placed',
    lines: 'Lines',
    total: 'Total',
    rejectedLead: 'Rejected by the supplier',
    rejectedReason: (reason: string) => `Reason: ${reason}`,
    pendingNote: "Waiting for the supplier to review this order. You'll get the result by email, and it will show here.",
    columnProduct: 'Product',
    columnUnit: 'Unit',
    columnQuantity: 'Quantity',
    columnUnitPrice: 'Unit price',
    columnLineTotal: 'Line total',
    orderTotal: 'Order total',
    notFoundTitle: "We can't find this order",
    notFoundBody: 'It may not exist, or it belongs to another account. Go back to your orders.',
  },

  status: {
    pending: 'Pending',
    accepted: 'Accepted',
    rejected: 'Rejected',
  },

  report: {
    title: 'Reports',
    salesByProduct: 'Sales by product',
    description: 'A PDF for the period you choose. The link is sent to your email.',
    from: 'From',
    to: 'To',
    requestReport: 'Request report',
    pastReportsNote: 'Past reports are not listed here. Keep the email.',
    failedLead: "The report wasn't requested.",
    failedBody: 'Try again in a moment.',
  },

  reportSent: {
    title: 'Report requested',
    lead: (reportName: string, period: string): RichText => [
      "We're preparing ",
      { strong: reportName },
      ' for ',
      { strong: period },
      '. A link to the PDF will arrive ',
      { strong: 'by email' },
      '.',
    ],
    storageNote: "Reports aren't stored in the app. Use the link in the email to open or download the PDF.",
    requestAnother: 'Request another report',
    backToCatalog: 'Back to catalog',
  },

  notifications: {
    title: 'Notifications',
    telegramTitle: 'Telegram',
    telegramUnavailable: 'Telegram is not available right now.',
    telegramNotLinked: 'Telegram is not linked. Email is used.',
    telegramLinked: (chatName: string) => `Linked${chatName === '' ? '' : ` to ${chatName}`}.`,
    getCode: 'Get code',
    unlink: 'Unlink',
    sendCode: (code: string, botUsername: string) => `Send this code to @${botUsername}: ${code}`,
    openBot: 'Open the bot in Telegram',
    codeExpires: (time: string) => `The code works until ${time}.`,
    telegramLoadFailed: "Couldn't load the Telegram status.",
    enrollFailed: 'Telegram is not available right now. Try again later.',
    unlinkFailed: "Couldn't unlink Telegram. Try again.",
    setForAll: 'Set for all',
    chooseChannel: 'Choose a channel',
    typesTitle: 'Send each notification by',
    fallbackNote: 'Telegram unavailable, using email.',
    saveFailed: "The settings weren't saved. Try again.",
    channelNotReady: 'That channel is not ready for your account. The list is updated, choose again.',
    loadingLabel: 'Loading notification settings',
    loadErrorTitle: "Couldn't load notification settings",
    loadErrorBody: 'Check your connection and try again.',
  },

  states: {
    lists: {
      foldersLoading: 'Loading folders',
      foldersErrorTitle: "Couldn't load folders",
      foldersErrorBody: 'Check your connection and try again.',
      productsLoading: 'Loading products',
      productsEmptyTitle: 'This folder has no products',
      productsEmptyBody: 'Pick another folder from the list on the left.',
      productsErrorTitle: "Couldn't load products",
      productsErrorBody: 'Something went wrong on our side. Try again in a moment.',
      loadMoreProductsError: "Couldn't load more products.",
      loadMoreOrdersError: "Couldn't load more orders.",
      ordersLoading: 'Loading orders',
      ordersEmptyTitle: 'No orders yet',
      ordersEmptyBody: 'Orders you place will show here, newest first.',
      ordersErrorTitle: "Couldn't load your orders",
      ordersErrorBody: 'Check your connection and try again.',
      orderDetailsErrorTitle: "Couldn't load this order",
      orderDetailsErrorBody: 'It may be a connection problem. Try again or go back to your orders.',
    },
    forms: {
      cartFull: CART_FULL,
    },
  },

  validation: {
    quantity: {
      enterQuantity: 'Enter a quantity.',
      useNumber: 'Use a number, like 2 or 2.5.',
      maxDecimals: 'Use up to 3 decimal places.',
      maxIntegerDigits: 'Use up to 9 digits before the decimal point.',
      mustBePositive: 'Quantity must be more than 0.',
      cartLineMaxDecimals: 'Up to 3 decimal places.',
      cartFull: CART_FULL,
    },
    report: {
      chooseStartDate: 'Choose a start date.',
      chooseEndDate: 'Choose an end date.',
      endBeforeStart: 'The end date is before the start date.',
    },
  },
} as const;
