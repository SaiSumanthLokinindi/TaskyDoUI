import { ChangeEvent, memo, useCallback, useEffect, useState } from 'react';
import DesktopDateInput from 'src/components/DesktopDateInput/DesktopDateInput';
import FilterableListInput from 'src/components/FilterableListInput/FilterableListInput';
import Flex from 'src/components/Flex/flex';
import Input from 'src/components/Input/input';
import { StyledInput } from 'src/components/Input/input.styles';
import Select from 'src/components/Select/Select';
import Tag, { TagProps } from 'src/components/Tag/Tag';
import Toggle from 'src/components/Toggle/Toggle';
import { useMedia } from 'src/styles/useMedia';
import styled, { css } from 'styled-components';
import axios from 'src/axios-instance/axios-instance';
import { MenuItemProps } from 'src/components/Menu/MenuItem';
import { debounce } from 'src/shared/utils';
import { FieldValue, useForm } from 'src/hooks/useForm';
import { fieldRequiredValidator } from 'src/utils/validators';
import { useModal } from 'src/components/Modal/ModalContext';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch } from 'src/store';
import { addTask, updateTask } from 'src/store/Task/TaskThunks';
import { TaskInfo } from 'src/store/Task/Task.types';
import {
    PRIORITY_LABEL_MAP,
    PRIORITY_LABELS,
    PRIORITY_MAP,
} from 'src/components/Priority/constants';
import { formatDateLocale, isAfter, toInputDate } from 'src/utils/dates';
import { SelectTaskById } from 'src/store/Task/TaskSelectors';
import { StyledError } from '../Authentication/authentication.styles';
import { useTheme } from 'styled-components';

const StyledEditTaskContainer = styled.form(({ theme: { spacing } }) => {
    return css`
        width: 100%;
        & > *:not(:first-child) ${StyledInput} {
            font-size: 0.825rem;
        }

        display: flex;
        flex-direction: column;
        row-gap: calc(3 * ${spacing});

        ${StyledError} {
            margin: unset;
        }
    `;
});

enum FormType {
    Add = 'ADD',
    Edit = 'EDIT',
}

export interface EditTaskProps {
    id?: TaskInfo['id'];
}

type TaskFormData = Omit<TaskInfo, 'id'>;

const generateTaskInfo = (
    taskData: Record<string, FieldValue>,
): TaskFormData => {
    return {
        label: taskData.label,
        description: taskData.taskDescription,
        status: {
            completed: taskData.taskCompleted,
        },
        scheduleDate: taskData.scheduleDate,
        dueDate: taskData.dueDate,
        priority: PRIORITY_LABEL_MAP[taskData.taskPriority as string],
        tags: taskData.tags,
    } as TaskFormData;
};

const EditTask = memo(({ id }: EditTaskProps) => {
    const theme = useTheme();
    const defaultTaskData = useSelector((state) => SelectTaskById(state, id));
    const { isDesktop } = useMedia();
    const { setActions, closeModal } = useModal();
    const dispatch = useDispatch<AppDispatch>();

    const [tagInputValue, setTagInputValue] = useState('');
    const [tagSuggestions, setTagSuggestions] = useState<MenuItemProps[]>([]);
    const [tagsLoading, setTagsLoading] = useState(false);
    const [actionProgress, setActionProgress] = useState(false);
    const [taskFormError, setTaskFormError] = useState<string>();

    const {
        registerInput,
        deregisterInput,
        data: taskData,
        errors: taskErrors,
        setFieldValue,
        runFieldValidators,
        runAllValidators,
        resetFieldError,
    } = useForm();

    useEffect(() => {
        registerInput({
            name: 'taskCompleted',
            defaultValue: defaultTaskData?.status?.completed,
            validators: [],
        });
        registerInput({
            name: 'label',
            defaultValue: defaultTaskData?.label,
            validators: [fieldRequiredValidator('label')],
        });
        registerInput({
            name: 'taskDescription',
            defaultValue: defaultTaskData?.description,
            validators: [],
        });
        registerInput({
            name: 'taskPriority',
            defaultValue:
                defaultTaskData?.priority !== undefined
                    ? PRIORITY_MAP[defaultTaskData.priority].label
                    : undefined,
            validators: [],
        });
        registerInput({
            name: 'scheduleDate',
            defaultValue: defaultTaskData?.scheduleDate,
            validators: [
                (data: Record<string, FieldValue>) => {
                    const hasBothDates = !!(data.scheduleDate && data.dueDate);

                    if (
                        hasBothDates &&
                        isAfter(
                            data.scheduleDate as string,
                            data.dueDate as string,
                        )
                    ) {
                        return 'Schedule date cannot be after the due date';
                    }
                    return '';
                },
            ],
        });
        registerInput({
            name: 'dueDate',
            defaultValue: defaultTaskData?.dueDate,
            validators: [
                (data: Record<string, FieldValue>) => {
                    const hasBothDates = !!(data.scheduleDate && data.dueDate);

                    if (
                        hasBothDates &&
                        isAfter(
                            data.scheduleDate as string,
                            data.dueDate as string,
                        )
                    ) {
                        return 'Due date cannot be before schedule date';
                    }
                    return '';
                },
            ],
        });
        registerInput({
            name: 'tags',
            defaultValue: defaultTaskData?.tags || [],
            validators: [],
        });

        return () => {
            deregisterInput(
                'taskCompleted',
                'label',
                'taskDescription',
                'taskPriority',
                'scheduleDate',
                'dueDate',
                'tags',
            );
        };
    }, [registerInput, deregisterInput, defaultTaskData]);

    // handles submit of task data for adding or editing a task, determines types based on the availability of id
    const handleSubmitTaskData = useCallback(
        async (type: FormType) => {
            if (!runAllValidators()) {
                setTaskFormError(undefined);
                setActionProgress(true);

                const taskInfo = generateTaskInfo(taskData);

                try {
                    if (type === FormType.Add)
                        await dispatch(addTask(taskInfo)).unwrap();
                    else if (id && type === FormType.Edit)
                        await dispatch(
                            updateTask({ id, ...taskInfo }),
                        ).unwrap();
                    closeModal();
                } catch (err) {
                    setTaskFormError(err as string);
                } finally {
                    setActionProgress(false);
                }
            }
        },
        [taskData, runAllValidators, dispatch, closeModal, id],
    );

    // Setting actions for Edit Task form modal
    useEffect(() => {
        setActions([
            {
                label: id ? 'Edit Task' : 'Add Task',
                onClick: () => {
                    if (id) {
                        void handleSubmitTaskData(FormType.Edit);
                    } else {
                        void handleSubmitTaskData(FormType.Add);
                    }
                },
                variant: 'primary',
                progress: actionProgress,
            },
        ]);

        return () => {
            setActions([]);
        };
    }, [setActions, handleSubmitTaskData, actionProgress, id]);

    const fetchTagSuggestions = debounce(
        (event: ChangeEvent<HTMLInputElement>) => {
            if (!event.target.value) {
                setTagSuggestions([]);
                return;
            }
            setTagsLoading(true);
            axios
                .get<{ id: string; label: string }[]>('/tags/suggest', {
                    params: {
                        q: event.target.value,
                    },
                })
                .then((res) => {
                    if (res.status === 200) {
                        const tags: MenuItemProps[] = res.data.map((tag) => {
                            return {
                                id: tag.id,
                                label: tag.label,
                                selected: false,
                                onSelect: (selectedTag: MenuItemProps) => {
                                    setTagInputValue(selectedTag.label);
                                },
                            };
                        });
                        setTagSuggestions(tags);
                    }
                })
                .catch((err) => {
                    console.error(err);
                })
                .finally(() => {
                    setTagsLoading(false);
                });
        },
        300,
    );

    const addTagHandler = useCallback(() => {
        if (
            tagInputValue &&
            !(taskData.tags as string[]).includes(tagInputValue)
        ) {
            setFieldValue('tags', [
                ...(taskData.tags as string[]),
                tagInputValue,
            ]);
            setTagInputValue('');
        }
    }, [taskData.tags, tagInputValue, setFieldValue]);

    const removeTagHandler = useCallback(
        (id: TagProps['id']) => {
            setFieldValue(
                'tags',
                (taskData.tags as string[])?.filter((tag) => tag !== id),
            );
        },
        [setFieldValue, taskData.tags],
    );

    return (
        <StyledEditTaskContainer
            onSubmit={(e) => {
                e.preventDefault();
            }}
        >
            {taskFormError && <StyledError>{taskFormError}</StyledError>}
            <Toggle
                label="Mark task as completed"
                id="task-completed"
                checked={taskData.taskCompleted as boolean}
                onChange={(e) => {
                    setFieldValue('taskCompleted', e.target.checked);
                }}
            />
            <Input
                type="text"
                placeholder="Title of task"
                name="task-label"
                label="Title"
                value={taskData.label as string}
                onChange={(e) => {
                    resetFieldError('label');
                    setFieldValue('label', e.target.value);
                }}
                onBlur={() => {
                    runFieldValidators('label');
                }}
                info={
                    taskErrors.label?.length > 0 ? taskErrors.label : undefined
                }
                status={taskErrors.label?.length > 0 ? 'error' : undefined}
            />
            <Input
                type="textarea"
                placeholder="Add more details about this task"
                name="task-description"
                label="Description"
                value={taskData.taskDescription as string}
                onChange={(e) => {
                    resetFieldError('taskDescription');
                    setFieldValue('taskDescription', e.target.value);
                }}
                onBlur={() => {
                    runFieldValidators('taskDescription');
                }}
                info={
                    taskErrors.taskDescription?.length > 0
                        ? taskErrors.taskDescription
                        : undefined
                }
                status={
                    taskErrors.taskDescription?.length > 0 ? 'error' : undefined
                }
            />
            <Select
                options={[...PRIORITY_LABELS.slice(1)]}
                label="Priority"
                name="taskPriority"
                placeholder="Select priority"
                value={taskData.taskPriority as number}
                onChange={(e) => {
                    resetFieldError('taskPriority');
                    setFieldValue('taskPriority', e.target.value);
                }}
                onBlur={() => {
                    runFieldValidators('taskPriority');
                }}
                info={
                    taskErrors.taskPriority?.length > 0
                        ? taskErrors.taskPriority
                        : undefined
                }
                status={
                    taskErrors.taskPriority?.length > 0 ? 'error' : undefined
                }
            />

            <Flex columnGap="8px">
                {isDesktop ? (
                    <>
                        <DesktopDateInput
                            placeholder="DD-MMM-YYYY"
                            label="Schedule Date"
                            name="scheduleDate"
                            defaultDate={formatDateLocale(
                                taskData.scheduleDate as string,
                            )}
                            onChange={(e) => {
                                resetFieldError('scheduleDate');
                                setFieldValue('scheduleDate', e.target.value);
                            }}
                            info={
                                taskErrors.scheduleDate?.length > 0
                                    ? taskErrors.scheduleDate
                                    : undefined
                            }
                            status={
                                taskErrors.scheduleDate?.length > 0
                                    ? 'error'
                                    : undefined
                            }
                        />
                        <DesktopDateInput
                            placeholder="DD-MMM-YYYY"
                            label="Due Date"
                            name="dueDate"
                            defaultDate={formatDateLocale(
                                taskData.dueDate as string,
                            )}
                            onChange={(e) => {
                                resetFieldError('dueDate');
                                setFieldValue('dueDate', e.target.value);
                            }}
                            info={
                                taskErrors.dueDate?.length > 0
                                    ? taskErrors.dueDate
                                    : undefined
                            }
                            status={
                                taskErrors.dueDate?.length > 0
                                    ? 'error'
                                    : undefined
                            }
                        />
                    </>
                ) : (
                    <>
                        <Input
                            type="date"
                            placeholder="Schedule Date"
                            name="task-schedule-date"
                            label="Schedule Date"
                            value={toInputDate(
                                (taskData.scheduleDate as string) || '',
                            )}
                            onChange={(e) => {
                                setFieldValue('scheduleDate', e.target.value);
                            }}
                        />
                        <Input
                            type="date"
                            placeholder="Due Date"
                            name="task-due-date"
                            label="Due Date"
                            value={toInputDate(
                                (taskData.dueDate as string) || '',
                            )}
                            onChange={(e) => {
                                setFieldValue('dueDate', e.target.value);
                            }}
                        />
                    </>
                )}
            </Flex>
            <Flex
                alignItems="flex-end"
                columnGap={`calc(2 * ${theme.spacing})`}
            >
                <FilterableListInput
                    type="text"
                    placeholder="Add tags"
                    name="task-tags"
                    label="Tags"
                    value={tagInputValue}
                    menuItems={tagSuggestions}
                    style={{ flexGrow: 1 }}
                    onChange={(event: ChangeEvent<HTMLInputElement>) => {
                        setTagInputValue(event.target.value);
                        fetchTagSuggestions(event);
                    }}
                    menuLoading={tagsLoading}
                    actions={[
                        {
                            label: 'Add Tag',
                            onClick: addTagHandler,
                            variant: 'simple',
                            type: 'button',
                            disabled: !tagInputValue,
                        },
                    ]}
                />
            </Flex>
            <Flex gap={theme.spacing} flexWrap="wrap">
                {(taskData?.tags as string[])?.map((tag) => (
                    <Tag
                        id={tag}
                        key={tag}
                        label={tag}
                        onRemove={removeTagHandler}
                    />
                ))}
            </Flex>
        </StyledEditTaskContainer>
    );
});

EditTask.displayName = 'EditTask';

export default EditTask;
