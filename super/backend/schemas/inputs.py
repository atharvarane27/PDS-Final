from pydantic import BaseModel, Field

class SalesPredictionInput(BaseModel):
    discount: float = Field(..., ge=0.0, le=0.5, example=0.2)
    quantity: int = Field(..., ge=1, le=50, example=5)
    month: int = Field(..., ge=1, le=12, example=11)
    quarter: int = Field(..., ge=1, le=4, example=4)

class ChurnInput(BaseModel):
    recency: int = Field(..., ge=0, example=45)
    frequency: int = Field(..., ge=1, example=12)
    monetary: float = Field(..., ge=0.0, example=1200.50)

class AnomalyInput(BaseModel):
    sales: float = Field(..., example=500.0)
    profit: float = Field(..., example=-150.0)
    discount: float = Field(..., ge=0.0, le=0.5, example=0.4)
