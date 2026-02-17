const { Pool } = require('pg');
const pool = new Pool({
    connectionString: 'postgresql://postgres:sistema.erp@72.62.82.24:5433/sistema-erp?schema=public',
    connectionTimeoutMillis: 20000
});

const query = `
DO $$ 
BEGIN 
    BEGIN
        ALTER TABLE cash_closings ADD COLUMN vef_cash_system DECIMAL(18,2) DEFAULT 0;
    EXCEPTION
        WHEN duplicate_column THEN RAISE NOTICE 'column vef_cash_system already exists';
    END;
    BEGIN
        ALTER TABLE cash_closings ADD COLUMN vef_debit_system DECIMAL(18,2) DEFAULT 0;
    EXCEPTION
        WHEN duplicate_column THEN RAISE NOTICE 'column vef_debit_system already exists';
    END;
    BEGIN
        ALTER TABLE cash_closings ADD COLUMN vef_transfer_system DECIMAL(18,2) DEFAULT 0;
    EXCEPTION
        WHEN duplicate_column THEN RAISE NOTICE 'column vef_transfer_system already exists';
    END;
    BEGIN
        ALTER TABLE cash_closings ADD COLUMN vef_credit_system DECIMAL(18,2) DEFAULT 0;
    EXCEPTION
        WHEN duplicate_column THEN RAISE NOTICE 'column vef_credit_system already exists';
    END;
    BEGIN
        ALTER TABLE cash_closings ADD COLUMN cop_cash_system DECIMAL(18,2) DEFAULT 0;
    EXCEPTION
        WHEN duplicate_column THEN RAISE NOTICE 'column cop_cash_system already exists';
    END;
    BEGIN
        ALTER TABLE cash_closings ADD COLUMN cop_transfer_system DECIMAL(18,2) DEFAULT 0;
    EXCEPTION
        WHEN duplicate_column THEN RAISE NOTICE 'column cop_transfer_system already exists';
    END;
    BEGIN
        ALTER TABLE cash_closings ADD COLUMN usd_cash_system DECIMAL(18,2) DEFAULT 0;
    EXCEPTION
        WHEN duplicate_column THEN RAISE NOTICE 'column usd_cash_system already exists';
    END;
    BEGIN
        ALTER TABLE cash_closings ADD COLUMN usd_zelle_system DECIMAL(18,2) DEFAULT 0;
    EXCEPTION
        WHEN duplicate_column THEN RAISE NOTICE 'column usd_zelle_system already exists';
    END;
    BEGIN
        ALTER TABLE cash_closings ADD COLUMN reconciliation_status VARCHAR(50) DEFAULT 'white';
    EXCEPTION
        WHEN duplicate_column THEN RAISE NOTICE 'column reconciliation_status already exists';
    END;
    BEGIN
        ALTER TABLE cash_closings ADD COLUMN reconciliation_notes TEXT;
    EXCEPTION
        WHEN duplicate_column THEN RAISE NOTICE 'column reconciliation_notes already exists';
    END;
END $$;
`;

(async () => {
    try {
        await pool.query(query);
        console.log('Reconciliation columns added successfully');
    } catch (e) {
        console.error(e.message);
    } finally {
        await pool.end();
    }
})();
