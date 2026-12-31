import express from 'express';
import { DatabaseError, Pool } from 'pg';

const port = 3001;
const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
    throw new Error('Defina DATABASE_URL');
}

const pool = new Pool({ connectionString });
const app = express();
app.use(express.json());

app.get('/health', async (_req, res) => {
    await pool.query('SELECT 1');
    res.json({ status: 'ok' });
});

app.get('/api/users', async (_req, res) => {
    const result = await pool.query('SELECT id, name, email FROM users ORDER BY id');
    res.json(result.rows);
});

app.post('/api/users', async (req, res) => {
    const { name, email } = req.body ?? {};

    if (typeof name !== 'string' || typeof email !== 'string' || !name.trim() || !email.trim()) {
        res.status(400).json({ error: 'Informe nome e email' });
        return;
    }

    try {
        const result = await pool.query(
            'INSERT INTO users (name, email) VALUES ($1, $2) RETURNING id, name, email',
            [name.trim(), email.trim().toLowerCase()]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        const uniqueViolation = '23505';
        if (err instanceof DatabaseError && err.code === uniqueViolation) {
            res.status(409).json({ error: 'Este email já está cadastrado' });
            return;
        }
        throw err;
    }
});

// Apaga todos os usuários: só existe quando a aplicação sobe para os testes.
if (process.env.NODE_ENV === 'test') {
    app.post('/api/testing/reset', async (_req, res) => {
        await pool.query('TRUNCATE TABLE users RESTART IDENTITY CASCADE');
        await pool.query('INSERT INTO users (name, email) VALUES ($1, $2)', [
            'Tester',
            'test@example.com',
        ]);
        res.status(204).end();
    });
}

app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error(err);
    res.status(500).json({ error: 'Erro interno' });
});

app.listen(port, () => console.log(`Backend na porta ${port}`));
