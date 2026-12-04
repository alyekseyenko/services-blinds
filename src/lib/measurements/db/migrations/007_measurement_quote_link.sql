CREATE TABLE IF NOT EXISTS measurement_quote_link (
    opportunity_id UUID NOT NULL,
    sheet_id UUID NOT NULL,
    sheet_version INTEGER NOT NULL,
    budget_id TEXT,
    budget_number TEXT,
    budget_status TEXT,
    total_with_tax NUMERIC(14, 4),
    budget_url TEXT,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (sheet_id, sheet_version)
);

CREATE INDEX IF NOT EXISTS idx_measurement_quote_link_opportunity ON measurement_quote_link (opportunity_id);