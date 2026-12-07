import {
    memo,
    FC,
    ReactNode,
    useState,
    useEffect,
    useRef,
    useCallback,
} from 'react';
import Text from '../Text/Text';
import Flex from '../Flex/flex';
import { useTheme } from 'styled-components';
import {
    StyledUserInfo,
    StyledInitials,
    StyledUserDetails,
    StyledEditableUserDetails,
    StyledChangePasswordContainer,
    StyledUserMeta,
    StyledLogoutButton,
} from './UserInfo.styles';
import { useModal } from '../Modal/ModalContext';
import {
    clearUserProfile,
    setUserProfile,
    type UserInfo,
} from 'src/store/User/UserSlice';
import axios from 'src/axios-instance/axios-instance';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
    FaCalendarAlt,
    FaHistory,
    FaRegUser,
    FaUserCircle,
} from 'react-icons/fa';
import Input from '../Input/input';
import { MdLogout, MdOutlineEmail } from 'react-icons/md';
import { RiLockPasswordLine } from 'react-icons/ri';
import { IoEyeOutline } from 'react-icons/io5';
import Button from '../Button/button';
import useBreakpoint from 'src/hooks/useBreakpoint';
import { useForm } from 'src/hooks/useForm';
import {
    conditionalRequiredValidator,
    fieldRequiredValidator,
    fieldValueSimilarityValidator,
    passwordCriteriaValidator,
} from 'src/utils/validators';
import { BaseUIProps } from 'src/types/base.types';
import { HiOutlineSave } from 'react-icons/hi';
import { AuthResponse } from 'src/contexts/AuthContext/AuthContext';
import { RootState } from 'src/store';
import { getTimeAgo } from 'src/utils/dates';

export interface UserInfoProps {
    /** User image prop */
    visual?: ReactNode;
    /** Primary information about the user */
    primary: string;
    /** Secondary text shown below the user name
     * useful to showing any dynamic useful information like tasks due or the date etc
     */
    secondary?: string;
    /** Email of user */
    email: string;
    /**
     * @default false
     * user to indicate loading state of user data
     */
    loading?: boolean;
}

const Initials = ({ name, ...restProps }: { name: string } & BaseUIProps) => {
    return (
        <StyledInitials
            {...restProps}
            alignItems="center"
            justifyContent="center"
        >
            <span>
                {name
                    .split(' ')
                    .map((word) => word.charAt(0))
                    .slice(0, 2)
                    .join('')
                    .toUpperCase()}
            </span>
        </StyledInitials>
    );
};

const UserProfile = memo(({ onUserLogout }: { onUserLogout: () => void }) => {
    const { name, email, createdAt, passwordUpdatedAt } = useSelector(
        (state: RootState) => {
            return {
                name: state.user.profile.name,
                email: state.user.profile.email,
                createdAt: state.user.meta.createdAt,
                passwordUpdatedAt: state.user.meta.passwordUpdatedAt,
            };
        },
    );
    const theme = useTheme();
    const isMobile = !useBreakpoint('md');
    const dispatch = useDispatch();

    const [logoutProgress, setLogoutProgress] = useState(false);
    const [saveProgress, setSaveProgress] = useState(false);
    const [
        toggleCurrentPasswordVisibility,
        setToggleCurrentPasswordVisibility,
    ] = useState(false);
    const [toggleNewPasswordVisibility, setToggleNewPasswordVisibility] =
        useState(false);
    const [
        toggleConfirmPasswordVisibility,
        setToggleConfirmPasswordVisibility,
    ] = useState(false);

    const { setActions } = useModal();

    const {
        data: formData,
        errors: formErrors,
        registerInput,
        deregisterInput,
        setFieldValue,
        runAllValidators,
        resetFieldError,
    } = useForm();

    useEffect(() => {
        registerInput({
            name: 'name',
            defaultValue: name,
            validators: [fieldRequiredValidator('name')],
        });
        registerInput({
            name: 'email',
            defaultValue: email,
            validators: [fieldRequiredValidator('email')],
        });
        registerInput({
            name: 'currentPassword',
            validators: [
                conditionalRequiredValidator('currentPassword', [
                    'newPassword',
                    'confirmPassword',
                ]),
            ],
        });
        registerInput({
            name: 'newPassword',
            validators: [
                passwordCriteriaValidator('newPassword', 'invalid password'),
                conditionalRequiredValidator('newPassword', [
                    'currentPassword',
                    'confirmPassword',
                ]),
                fieldValueSimilarityValidator(
                    'currentPassword',
                    'newPassword',
                    'New password cannot be same as current password',
                    false,
                ),
            ],
        });
        registerInput({
            name: 'confirmPassword',
            validators: [
                fieldValueSimilarityValidator(
                    'newPassword',
                    'confirmPassword',
                    'Password does not match',
                    true,
                ),
                conditionalRequiredValidator('confirmPassword', [
                    'newPassword',
                    'currentPassword',
                ]),
            ],
        });

        return () => {
            deregisterInput(
                'name',
                'email',
                'currentPassword',
                'newPassword',
                'confirmPassword',
            );
        };
    }, [registerInput, deregisterInput, name, email]);

    const handleLogout = useCallback(() => {
        setLogoutProgress(true);
        axios
            .post('user/logout')
            .then((response) => {
                if (response.status === 200) {
                    onUserLogout();
                }
            })
            .catch((err) => {
                console.error('failed to logout user', err);
            })
            .finally(() => {
                setLogoutProgress(false);
            });
    }, [onUserLogout]);

    const resetPasswordFields = useCallback(() => {
        setFieldValue('currentPassword', '');
        setFieldValue('newPassword', '');
        setFieldValue('confirmPassword', '');
    }, [setFieldValue]);

    const handleSaveChanges = useCallback(() => {
        if (runAllValidators()) return;

        const updates: {
            name?: string;
            email?: string;
            password?: string;
            currentPassword?: string;
        } = {};

        if (name !== formData.name) updates.name = formData.name as string;
        if (email !== formData.email) updates.email = formData.email as string;
        if (formData.currentPassword)
            updates.currentPassword = formData.currentPassword as string;
        if (formData.newPassword)
            updates.password = formData.newPassword as string;

        if (Object.keys(updates).length === 0) return;

        setSaveProgress(true);
        axios
            .patch<AuthResponse>('/user', updates)
            .then((response) => {
                if (response.status === 200) {
                    if (response.data.token)
                        localStorage.setItem(
                            'accessToken',
                            response.data.token,
                        );
                    dispatch(setUserProfile(response.data.user));
                    resetPasswordFields();
                }
            })
            .catch((err) => {
                console.error('Failed to update user details', err);
            })
            .finally(() => {
                setSaveProgress(false);
            });
    }, [
        runAllValidators,
        formData,
        name,
        email,
        dispatch,
        resetPasswordFields,
    ]);

    useEffect(() => {
        setActions([
            ...(isMobile
                ? [
                      {
                          label: 'Logout',
                          onClick: handleLogout,
                          variant: 'basic' as const,
                          progress: logoutProgress,
                          icon: <MdLogout />,
                      },
                  ]
                : []),

            {
                label: 'Save changes',
                onClick: handleSaveChanges,
                variant: 'primary',
                icon: <HiOutlineSave />,
                progress: saveProgress,
            },
        ]);
    }, [
        setActions,
        logoutProgress,
        handleLogout,
        handleSaveChanges,
        isMobile,
        saveProgress,
    ]);

    return (
        <Flex direction="column" rowGap={`calc(3 * ${theme.spacing})`} grow={1}>
            <StyledUserDetails
                gap={`calc(1.5 * ${theme.spacing})`}
                direction={isMobile ? 'column' : 'row'}
                alignItems={isMobile ? 'center' : 'stretch'}
            >
                <Initials name={name} style={{ alignSelf: 'center' }} />
                <Flex justifyContent="space-between" grow={1}>
                    <Flex
                        direction="column"
                        justifyContent="center"
                        alignItems={isMobile ? 'center' : 'stretch'}
                    >
                        <Text size="md">{name}</Text>
                        <Text variant="helper">{email}</Text>
                    </Flex>
                    {!isMobile && (
                        <Flex
                            justifyContent="center"
                            direction="column"
                            rowGap={theme.spacing}
                        >
                            <StyledUserMeta variant="helper">
                                <FaCalendarAlt
                                    style={{
                                        color: theme.baseColors.tertiary,
                                    }}
                                />
                                Member since{' '}
                                {new Date(createdAt as Date).toLocaleDateString(
                                    'en-GB',
                                    {
                                        month: 'short',
                                        year: 'numeric',
                                    },
                                )}
                            </StyledUserMeta>
                            <StyledLogoutButton
                                variant="basic"
                                onClick={handleLogout}
                                progress={logoutProgress}
                            >
                                <MdLogout />
                                <Text variant="helper">Logout</Text>
                            </StyledLogoutButton>
                        </Flex>
                    )}
                </Flex>
            </StyledUserDetails>
            <StyledEditableUserDetails
                gap={`calc(2 * ${theme.spacing})`}
                flexWrap={isMobile ? 'wrap' : 'nowrap'}
            >
                <Input
                    value={formData.name as string}
                    onChange={(e) => {
                        resetFieldError('name');
                        setFieldValue('name', e.target.value);
                    }}
                    label="FULL NAME"
                    initialAdornment={
                        <Flex style={{ opacity: 0.5 }} alignItems="center">
                            <FaRegUser />
                        </Flex>
                    }
                    status={formErrors.name?.length ? 'error' : undefined}
                    info={formErrors.name}
                />
                <Input
                    type="email"
                    value={formData.email as string}
                    onChange={(e) => {
                        resetFieldError('email');
                        setFieldValue('email', e.target.value);
                    }}
                    label="EMAIL ADDRESS"
                    initialAdornment={
                        <Flex
                            style={{
                                opacity: 0.5,
                                fontSize: '1.125rem',
                                marginBlockStart: '0.125rem',
                            }}
                            alignItems="center"
                        >
                            <MdOutlineEmail />
                        </Flex>
                    }
                    status={formErrors.email?.length ? 'error' : undefined}
                    info={formErrors.email}
                />
            </StyledEditableUserDetails>
            <StyledChangePasswordContainer
                direction="column"
                rowGap={`calc(2 * ${theme.spacing})`}
            >
                <Flex alignItems="center" justifyContent="space-between">
                    <Flex alignItems="center" columnGap={theme.spacing}>
                        <RiLockPasswordLine
                            style={{ color: theme.baseColors.tertiary }}
                        />
                        <Text size="md">Change Password</Text>
                    </Flex>
                    {!isMobile && passwordUpdatedAt && (
                        <StyledUserMeta variant="helper">
                            <FaHistory
                                style={{ color: theme.baseColors.tertiary }}
                            />
                            Last changed {getTimeAgo(passwordUpdatedAt)}
                        </StyledUserMeta>
                    )}
                </Flex>
                <Flex>
                    <Input
                        label="CURRENT PASSWORD"
                        type={
                            toggleCurrentPasswordVisibility
                                ? 'text'
                                : 'password'
                        }
                        value={formData.currentPassword as string}
                        onChange={(e) => {
                            resetFieldError('currentPassword');
                            setFieldValue('currentPassword', e.target.value);
                        }}
                        placeholder="*************"
                        endAdornment={
                            <Button
                                variant="simple"
                                style={{ padding: theme.spacing }}
                                onClick={() => {
                                    setToggleCurrentPasswordVisibility(
                                        (prev) => !prev,
                                    );
                                }}
                            >
                                <IoEyeOutline />
                            </Button>
                        }
                        status={
                            formErrors.currentPassword?.length
                                ? 'error'
                                : undefined
                        }
                        info={formErrors.currentPassword}
                    />
                </Flex>
                <Flex
                    gap={`calc(2 * ${theme.spacing})`}
                    flexWrap={isMobile ? 'wrap' : 'nowrap'}
                >
                    <Input
                        type={toggleNewPasswordVisibility ? 'text' : 'password'}
                        label="NEW PASSWORD"
                        value={formData.newPassword as string}
                        onChange={(e) => {
                            resetFieldError('newPassword');
                            setFieldValue('newPassword', e.target.value);
                        }}
                        placeholder="Minimun 8 characters"
                        endAdornment={
                            <Button
                                variant="simple"
                                style={{ padding: theme.spacing }}
                                onClick={() => {
                                    setToggleNewPasswordVisibility(
                                        (prev) => !prev,
                                    );
                                }}
                            >
                                <IoEyeOutline />
                            </Button>
                        }
                        style={{ flexGrow: 1 }}
                        status={
                            formErrors.newPassword?.length ? 'error' : undefined
                        }
                        info={formErrors.newPassword}
                    />
                    <Input
                        type={
                            toggleConfirmPasswordVisibility
                                ? 'text'
                                : 'password'
                        }
                        label="CONFIRM NEW PASSWORD"
                        value={formData.confirmPassword as string}
                        onChange={(e) => {
                            resetFieldError('confirmPassword');
                            setFieldValue('confirmPassword', e.target.value);
                        }}
                        placeholder="Repeat new password"
                        endAdornment={
                            <Button
                                variant="simple"
                                style={{ padding: theme.spacing }}
                                onClick={() => {
                                    setToggleConfirmPasswordVisibility(
                                        (prev) => !prev,
                                    );
                                }}
                            >
                                <IoEyeOutline />
                            </Button>
                        }
                        style={{ flexGrow: 1 }}
                        status={
                            formErrors.confirmPassword?.length
                                ? 'error'
                                : undefined
                        }
                        info={formErrors.confirmPassword}
                    />
                </Flex>
                <Text variant="helper">
                    Requires 8+ characters, atleast one lowercase, one
                    uppercase, one number and one special character
                </Text>
            </StyledChangePasswordContainer>
        </Flex>
    );
});

const UserInfo: FC<UserInfoProps> = memo(
    ({ visual, primary, secondary, email, loading = false }: UserInfoProps) => {
        const theme = useTheme();
        const { openModal, closeModal } = useModal();
        const dispatch = useDispatch();
        const navigate = useNavigate();
        const userLoggedOut = useRef(false);

        const handleLogoutComplete = () => {
            if (userLoggedOut.current) {
                dispatch(clearUserProfile());
                localStorage.removeItem('accessToken');
                navigate('/login', { replace: true });
            }
        };

        const handleClick = () => {
            openModal({
                title: {
                    label: 'User Profile',
                    icon: <FaUserCircle />,
                },
                body: (
                    <UserProfile
                        name={primary}
                        email={email}
                        onUserLogout={() => {
                            userLoggedOut.current = true;
                            closeModal();
                        }}
                    />
                ),
                onDismiss: handleLogoutComplete,
            });
        };

        return (
            <StyledUserInfo role="button" onClick={handleClick}>
                {visual || <Initials name={primary} />}
                <Flex
                    direction="column"
                    rowGap={`calc(0.75 * ${theme.spacing})`}
                    justifyContent="center"
                >
                    {loading ? (
                        <span>Loading...</span>
                    ) : (
                        <Text size="rg">{primary}</Text>
                    )}
                    <Text variant="helper" size="xxs">
                        {secondary}
                    </Text>
                </Flex>
            </StyledUserInfo>
        );
    },
);

export default UserInfo;
