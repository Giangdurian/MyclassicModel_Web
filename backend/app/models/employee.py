from sqlalchemy import Column, Integer, String, ForeignKey
from sqlalchemy.orm import relationship
from app.models import Base


class Employee(Base):
    __tablename__ = "employees"

    employeeNumber = Column(Integer, primary_key=True, autoincrement=False)
    lastName = Column(String(50), nullable=False)
    firstName = Column(String(50), nullable=False)
    extension = Column(String(10), nullable=False)
    email = Column(String(100), nullable=False)
    officeCode = Column(String(10), ForeignKey("offices.officeCode"), nullable=False)
    reportsTo = Column(Integer, ForeignKey("employees.employeeNumber"), nullable=True)
    jobTitle = Column(String(50), nullable=False)

    office = relationship("Office", back_populates="employees", lazy="selectin")
    customers = relationship("Customer", back_populates="salesRep", lazy="selectin")
    manager = relationship(
        "Employee", remote_side=[employeeNumber], lazy="selectin"
    )
