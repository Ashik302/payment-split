import React, { useState } from 'react';
import Storage from '@/utils/storage.js';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Platform,
    KeyboardAvoidingView,
    Alert,
} from 'react-native';
import { useForm, Controller, FieldValues } from 'react-hook-form';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import axios, { AxiosResponse } from 'axios';
import { useLocalSearchParams } from 'expo-router';

interface FormData {
    name?: string;
    email: string;
    password: string;
    phone?: string;
}

interface ApiResponse {
    statusCode?: number;
    message?: string;
    data?: any;
    token?: string;
    user?: any;
}

export default function SignIn(): React.JSX.Element {
    const { control, handleSubmit, formState: { errors } } = useForm<FormData>();
    const [showPassword, setShowPassword] = useState<boolean>(false);
    const [isSignUp, setIsSignUp] = useState<boolean>(true);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const router = useRouter();
    const isWeb: boolean = Platform.OS === 'web';

    const params = useLocalSearchParams();
    const token = typeof params.token === 'string' ? params.token : undefined;

    const BASE_URL: string | undefined =
        Platform.OS === 'web'
            ? process.env.EXPO_PUBLIC_WEB_API_URL
            : process.env.EXPO_PUBLIC_MOBILE_API_URL;

    console.log("this is the base url: ", BASE_URL);

    const onSubmit = async (data: FormData): Promise<void> => {
        if (!BASE_URL) {
            Alert.alert('Error', 'API URL not configured');
            return;
        }

        setIsLoading(true);
        
        try {
            const endpoint: string = isSignUp ? '/api/user/register' : '/api/user/login';

            const payload: FormData & { token?: string } = { ...data };
            if (token) {
                payload.token = token;
            }

            const response: AxiosResponse<ApiResponse> = await axios.post(
                `${BASE_URL}${endpoint}`, 
                 payload 
            );
            
            console.log(response);
            const userData: ApiResponse = response.data;
            console.log(userData.statusCode);
            
            if (userData.statusCode) {
                Alert.alert('Error', 'Invalid credentials');
                return;
            }
            
            await Storage.setItem('user', JSON.stringify(userData));
            router.replace('/home');
        } catch (error: any) {
            console.log(error);
            const errorMessage = error.response?.data?.message || error.message || 'Authentication failed';
            Alert.alert('Auth Error', errorMessage);
        } finally {
            setIsLoading(false);
        }
    };

    const togglePasswordVisibility = (): void => {
        setShowPassword(!showPassword);
    };

    const toggleSignMode = (): void => {
        setIsSignUp(!isSignUp);
    };

    return (
        <LinearGradient colors={['#f0f4ff', '#ffffff']} style={styles.container}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                style={[styles.innerContainer, isWeb && { maxWidth: 500, width: '90%' }]}
            >
                <Text style={styles.title}>
                    {isSignUp ? 'Create an Account' : 'Welcome Back'}
                </Text>

                {isSignUp && (
                    <>
                        <Controller
                            control={control}
                            name="name"
                            rules={{ required: 'Name is required' }}
                            render={({ field: { onChange, value } }) => (
                                <View style={styles.inputContainer}>
                                    <Ionicons name="person-outline" size={20} color="#555" style={styles.icon} />
                                    <TextInput
                                        placeholder="Name"
                                        value={value || ''}
                                        onChangeText={onChange}
                                        style={styles.input}
                                        editable={!isLoading}
                                    />
                                </View>
                            )}
                        />
                        {errors.name && <Text style={styles.error}>{errors.name.message}</Text>}
                    </>
                )}

                <Controller
                    control={control}
                    name="email"
                    rules={{ 
                        required: 'Email is required',
                        pattern: {
                            value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                            message: 'Invalid email address'
                        }
                    }}
                    render={({ field: { onChange, value } }) => (
                        <View style={styles.inputContainer}>
                            <Ionicons name="mail-outline" size={20} color="#555" style={styles.icon} />
                            <TextInput
                                placeholder="Email"
                                value={value || ''}
                                onChangeText={onChange}
                                style={styles.input}
                                keyboardType="email-address"
                                autoCapitalize="none"
                                editable={!isLoading}
                            />
                        </View>
                    )}
                />
                {errors.email && <Text style={styles.error}>{errors.email.message}</Text>}

                <Controller
                    control={control}
                    name="password"
                    rules={{ 
                        required: 'Password is required',
                        minLength: {
                            value: 6,
                            message: 'Password must be at least 6 characters'
                        }
                    }}
                    render={({ field: { onChange, value } }) => (
                        <View style={styles.inputContainer}>
                            <Ionicons name="lock-closed-outline" size={20} color="#555" style={styles.icon} />
                            <TextInput
                                placeholder="Password"
                                value={value || ''}
                                onChangeText={onChange}
                                secureTextEntry={!showPassword}
                                style={styles.input}
                                editable={!isLoading}
                            />
                            <TouchableOpacity onPress={togglePasswordVisibility} disabled={isLoading}>
                                <Ionicons
                                    name={showPassword ? 'eye' : 'eye-off'}
                                    size={20}
                                    color="#555"
                                    style={styles.eyeIcon}
                                />
                            </TouchableOpacity>
                        </View>
                    )}
                />
                {errors.password && <Text style={styles.error}>{errors.password.message}</Text>}

                {isSignUp && (
                    <>
                        <Controller
                            control={control}
                            name="phone"
                            rules={{ 
                                required: 'Phone is required',
                                pattern: {
                                    value: /^[+]?[\d\s\-\(\)]+$/,
                                    message: 'Invalid phone number'
                                }
                            }}
                            render={({ field: { onChange, value } }) => (
                                <View style={styles.inputContainer}>
                                    <Ionicons name="call-outline" size={20} color="#555" style={styles.icon} />
                                    <TextInput
                                        placeholder="Phone"
                                        value={value || ''}
                                        onChangeText={onChange}
                                        style={styles.input}
                                        keyboardType="phone-pad"
                                        editable={!isLoading}
                                    />
                                </View>
                            )}
                        />
                        {errors.phone && <Text style={styles.error}>{errors.phone.message}</Text>}
                    </>
                )}

                <TouchableOpacity 
                    onPress={handleSubmit(onSubmit)} 
                    style={[styles.button, isLoading && styles.buttonDisabled]}
                    disabled={isLoading}
                >
                    <Text style={styles.buttonText}>
                        {isLoading ? 'Loading...' : (isSignUp ? 'Sign Up' : 'Sign In')}
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity 
                    onPress={toggleSignMode} 
                    style={{ marginTop: 16 }}
                    disabled={isLoading}
                >
                    <Text style={{ color: '#555', textAlign: 'center' }}>
                        {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
                        <Text style={{ color: '#4e8df5' }}>
                            {isSignUp ? 'Sign In' : 'Sign Up'}
                        </Text>
                    </Text>
                </TouchableOpacity>
            </KeyboardAvoidingView>
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    innerContainer: {
        width: '100%',
        maxWidth: 400,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        textAlign: 'center',
        marginBottom: 30,
        color: '#333',
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        borderRadius: 8,
        paddingHorizontal: 15,
        marginBottom: 15,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
    },
    icon: {
        marginRight: 10,
    },
    input: {
        flex: 1,
        height: 50,
        fontSize: 16,
        color: '#333',
    },
    eyeIcon: {
        marginLeft: 10,
    },
    button: {
        backgroundColor: '#4e8df5',
        borderRadius: 8,
        paddingVertical: 15,
        alignItems: 'center',
        marginTop: 10,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
    },
    buttonDisabled: {
        backgroundColor: '#a0a0a0',
    },
    buttonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    error: {
        color: '#e74c3c',
        fontSize: 12,
        marginBottom: 10,
        marginTop: -10,
        paddingLeft: 5,
    },
});