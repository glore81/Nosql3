# Online Bookstore
~~~mermaid
erDiagram
    AUTHORS }|--o{ BOOKS : "authors[1..5] copies id and name"
    CUSTOMERS ||--o{ ORDERS : customerId
    CUSTOMERS ||--o{ REVIEWS : customerId
    BOOKS ||--o{ REVIEWS : bookId
    BOOKS }|--o{ ORDERS : "items[1..20] snapshot"
    CUSTOMERS ||--o{ ADDRESS : "embedded 0..5"
    BOOKS ||--o{ PREVIEW : "embedded 0..5"
    REVIEWS ||--o| PREVIEW : reviewId
~~~
Address and Preview are embedded objects. Only the five uppercase plural entities are collections. Each book also has 1–5 genre strings. Orders keep the title and price at checkout. Author names track corrections.
