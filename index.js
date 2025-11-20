import 'dotenv/config';
import { Pool } from 'pg';
import express from 'express';


const app = express()
app.use(express.json());

const main = async () => {
    const pool = new Pool({
        host: process.env.PGHOST,
        user: process.env.PGUSER,
        password: process.env.PGPASSWORD,
        database: process.env.DATABASE,
        port: process.env.PGPORT,
    });

    const connectDb = async () => {
        try {
            const res = await pool.connect();
            console.log("Connected to PostegreSQL")
            return res;
        } catch (error) {
            console.log(error);
            throw error;
        }
    };



    //     const query = `INSERT INTO artisans (name, profession, phone, email, city)
    //  VALUES ($1, 2$, 3$, $4, $5,) RETURNING *`;

    const db = await connectDb()

    app.post('/artisans', async (req, res) => {
        const body = req?.body

        try {
            if (!body?.name || !body?.profession || !body?.phone || !body?.email || !body?.city) {

                return res.status(403).json({ error: 'missing a field all fields are requiered!' })
            }

            const query = `INSERT INTO artisans (name, profession, phone, email, city) VALUES ('${body.name}', '${body.profession}','${body.phone}', '${body?.email}', '${body?.city}')  RETURNING *`
            // console.log(query);
            const data = await db.query(query, values);
            return res.status(201).json({ artisan: data.rows[0] })
        } catch (error) {
            console.log(error)
            res.status(500).json({ error: 'Server error' });

        }
    });

    app.get('artisans', async (req, res) => {
        try {
            const result = await db.query('SELECT * FROM artisans');
            res.json(result.rows);
        } catch (error) {
            console.log(error);
            res.status(500).json({ error: 'Server error' });
        }
    });

    app.get('/artisans/:id', async (req, res) => {
        try {
            const { id } = req.params;
            const result = await db.query('SELECT * FROM artisans WHERE id = $1', [id]);

            if (result.rows.length === 0) {
                return res.status(404).json({ error: 'Artisan not found' });
            }
            res.json(result.rows[0]);
        } catch (error) {
            console.log(error);
            res.status(500).json({ error: 'Server error' });
        }
    });

    app.put('/artisans/:id', async (req, res) => {
        try {
            const { id } = req.params;
            const { name, profession, phone, email, city } = req.body;

            const result = await db.query(
                `UPDATE artisans SET name=$1, profession=$2, phone=$3, email=$4, city=$5, WHERE id=$6 RETURNING *`
                [name, profession, phone, email, city, id]
            );

            if (result.rows.length === 0) {
                return res.status(404).json({ error: 'Artisan not found' });
            }
            res.json(result.rows[0]);
        } catch (error) {
            console.log(error);
            res.status(500).json({ error: 'Server error' });
        }

    });
    app.delete('/artisans/:id', async (req, res) => {
        try {
            const { id } = req.params;
            const result = await db.query('DELETE FROM artisans WHERE id=$1 RETURNING *', [id]);

            if (result.rows.length === 0) {
                return res.status(404).json | ({ error: 'Artisan not found' });
            }
            res.json({ message: 'Artisan deleted successfuly' });
        } catch (error) {
            console.log(error);
            res.status(500).json({ error: 'Server error' });
        }
    });


    app.listen(3030, () => console.log('server connected to the port 3030'))

};

main();