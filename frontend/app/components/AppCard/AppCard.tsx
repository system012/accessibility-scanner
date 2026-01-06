import { Card, type CardBodyProps, type CardRootProps } from '@chakra-ui/react';
import { forwardRef, type PropsWithChildren } from 'react';

export interface AppCardProps extends CardRootProps {
  bodyProps?: CardBodyProps;
}

export const AppCard = forwardRef<HTMLDivElement, PropsWithChildren<AppCardProps>>(
  ({ children, bodyProps, ...rest }, ref) => {
    return (
      <Card.Root
        ref={ref}
        borderWidth="1px"
        borderRadius="lg"
        bg="white"
        boxShadow="sm"
        {...rest}
      >
        <Card.Body p={6} {...bodyProps}>
          {children}
        </Card.Body>
      </Card.Root>
    );
  },
);

AppCard.displayName = 'AppCard';
