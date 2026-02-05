import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useParams, Link } from 'react-router-dom';

const Confirm: React.FC = () => {
    const { token } = useParams<{ token: string }>();
    const [message, setMessage] = useState('Confirming your account...');
    const [error, setError] = useState('');

    useEffect(() => {
        axios.get(`/api/confirm/${token}`)
            .then(res => setMessage(res.data.message))
            .catch(err => {
                setError(err.response?.data?.error || 'Confirmation failed');
                setMessage('');
            });
    }, [token]);

    return (
        <div className="flex items-center justify-center min-h-screen">
            <div className="w-full max-w-md p-8 space-y-6 bg-white rounded shadow-md text-center">
                <h2 className="text-2xl font-bold">Account Confirmation</h2>
                {message && <p className="text-green-600">{message}</p>}
                {error && <p className="text-red-600">{error}</p>}
                <Link to="/login" className="inline-block px-4 py-2 mt-4 text-white bg-blue-600 rounded hover:bg-blue-700">
                    Go to Login
                </Link>
            </div>
        </div>
    );
};

export default Confirm;
