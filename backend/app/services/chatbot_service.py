import google.generativeai as genai
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import text
from app.config import get_settings
import json
import re

SCHEMA_DESCRIPTION = """
ClassicModels MySQL Database Schema:

Tables:
1. customers (customerNumber PK, customerName, contactLastName, contactFirstName, phone, addressLine1, addressLine2, city, state, postalCode, country, salesRepEmployeeNumber FK->employees, creditLimit)
2. orders (orderNumber PK, orderDate, requiredDate, shippedDate, status, comments, customerNumber FK->customers)
3. orderdetails (orderNumber PK FK->orders, productCode PK FK->products, quantityOrdered, priceEach, orderLineNumber)
4. products (productCode PK, productName, productLine FK->productlines, productScale, productVendor, productDescription, quantityInStock, buyPrice, MSRP)
5. productlines (productLine PK, textDescription, htmlDescription, image)
6. employees (employeeNumber PK, lastName, firstName, extension, email, officeCode FK->offices, reportsTo FK->employees, jobTitle)
7. offices (officeCode PK, city, phone, addressLine1, addressLine2, state, country, postalCode, territory)
8. payments (customerNumber PK FK->customers, checkNumber PK, paymentDate, amount)

Relationships:
- customers.salesRepEmployeeNumber -> employees.employeeNumber
- orders.customerNumber -> customers.customerNumber
- orderdetails.orderNumber -> orders.orderNumber
- orderdetails.productCode -> products.productCode
- products.productLine -> productlines.productLine
- employees.officeCode -> offices.officeCode
- employees.reportsTo -> employees.employeeNumber
- payments.customerNumber -> customers.customerNumber
"""


async def ask_question(db: AsyncSession, question: str) -> dict:
    settings = get_settings()

    if not settings.GEMINI_API_KEY:
        return {
            "answer": "Chatbot chưa được cấu hình. Vui lòng thêm GEMINI_API_KEY vào file .env",
            "sql": None,
            "data": None,
        }

    try:
        genai.configure(api_key=settings.GEMINI_API_KEY)
        model = genai.GenerativeModel("gemini-2.5-flash")

        prompt = f"""You are a SQL expert assistant for a MySQL database. Given the following database schema and a user question, generate a SELECT SQL query to answer the question.

{SCHEMA_DESCRIPTION}

IMPORTANT RULES:
- Only generate SELECT queries (never INSERT, UPDATE, DELETE, DROP, etc.)
- Always use the exact table and column names from the schema above
- Return ONLY the SQL query, nothing else
- Do not use markdown formatting or code blocks
- If the question cannot be answered with a SQL query, respond with: CANNOT_ANSWER
- Limit results to 50 rows maximum

User question: {question}

SQL query:"""

        response = model.generate_content(prompt)
        sql_query = response.text.strip()

        # Remove markdown code blocks if present
        sql_query = re.sub(r"```sql\s*", "", sql_query)
        sql_query = re.sub(r"```\s*", "", sql_query)
        sql_query = sql_query.strip()

        if sql_query == "CANNOT_ANSWER" or not sql_query:
            return {
                "answer": "Xin lỗi, tôi không thể trả lời câu hỏi này bằng truy vấn SQL.",
                "sql": None,
                "data": None,
            }

        # Safety check: only allow SELECT
        if not sql_query.upper().startswith("SELECT"):
            return {
                "answer": "Xin lỗi, chỉ hỗ trợ truy vấn đọc dữ liệu (SELECT).",
                "sql": None,
                "data": None,
            }

        # Execute the query
        result = await db.execute(text(sql_query))
        rows = result.fetchall()
        columns = list(result.keys())

        # Format data
        data = [dict(zip(columns, row)) for row in rows]

        # Convert non-serializable types
        for row in data:
            for key, value in row.items():
                if hasattr(value, "isoformat"):
                    row[key] = value.isoformat()
                elif isinstance(value, bytes):
                    row[key] = str(value)
                else:
                    try:
                        json.dumps(value)
                    except (TypeError, ValueError):
                        row[key] = str(value)

        # Generate natural language answer
        answer_prompt = f"""Given this SQL query and its results, provide a concise, natural language answer in Vietnamese.

Question: {question}
SQL: {sql_query}
Results (first 10 rows): {json.dumps(data[:10], ensure_ascii=False, default=str)}
Total rows returned: {len(data)}

Answer in Vietnamese (concise, informative):"""

        answer_response = model.generate_content(answer_prompt)
        answer = answer_response.text.strip()

        return {
            "answer": answer,
            "sql": sql_query,
            "data": data,
        }

    except Exception as e:
        return {
            "answer": f"Đã xảy ra lỗi: {str(e)}",
            "sql": None,
            "data": None,
        }
