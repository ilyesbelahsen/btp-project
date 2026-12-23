import { Text, View } from "react-native";

type PageHeadingProps = {
  eyebrow: string;
  title: string;
  description?: string;
};

export function PageHeading({
  eyebrow,
  title,
  description,
}: PageHeadingProps) {
  return (
    <View className="px-5 pt-6 pb-4">
      <Text className="text-[10px] font-semibold uppercase tracking-widest text-primary">
        {eyebrow}
      </Text>
      <Text className="mt-2 text-3xl font-medium tracking-tight text-brand">
        {title}
      </Text>
      {description ? (
        <Text className="mt-2 text-sm leading-6 text-brand-muted">
          {description}
        </Text>
      ) : null}
    </View>
  );
}
